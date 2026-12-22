#!/usr/bin/env python3
"""
Pipeline FOSS de geração de vozes estúdio para o app Trilha.

Usa Kokoro-82M v1.0 (licença Apache 2.0) via kokoro-onnx + blend de vetores de estilo
acusticamente calibrados para cada um dos 6 coaches (pt-BR e en-US) + masterização
FFmpeg (corte de silêncio, filtro passa-alta 70 Hz, normalização EBU R128 -16 LUFS,
MP3 mono 24 kHz 48 kbps universal para iOS/Android/Desktop).

Uso:
  python3 scripts/gerar_vozes.py --model-dir /tmp/kokoro --workers 6
"""

import argparse
import concurrent.futures
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")

RAIZ = Path(__file__).resolve().parent.parent
SAIDA_AUDIO = RAIZ / "audio" / "vozes"
SAIDA_MANIFESTO = RAIZ / "js" / "data" / "vozes_manifesto.js"

# Perfis vocais calibrados acusticamente (F0 + IQR + cadência) em pt-BR e en-US.
# Em pt-BR ancoramos sempre em vetores nativos brasileiros (pm_alex, pm_santa, pf_dora)
# combinados com vetores expressivos de estilo para dar identidade única a cada coach.
PERFIS_COACH = {
    "tico": {
        "descricao_pt": "Grave brasileiro, quentinho e acolhedor (Tico)",
        "descricao_en": "Deep, warm, cozy gentle-giant (Tico)",
        "pt_blend": [("pm_alex", 0.55), ("pm_santa", 0.45)],
        "pt_speed": 0.94,
        "en_blend": [("bm_lewis", 0.45), ("am_onyx", 0.35), ("am_michael", 0.20)],
        "en_speed": 0.95,
    },
    "kaito": {
        "descricao_pt": "Sereno, grave e pausado em português brasileiro (Kaito)",
        "descricao_en": "Calm, deep, measured zen (Kaito)",
        "pt_blend": [("pm_alex", 0.80), ("pm_santa", 0.20)],
        "pt_speed": 0.88,
        "en_blend": [("jm_kumo", 0.45), ("bm_daniel", 0.35), ("am_onyx", 0.20)],
        "en_speed": 0.89,
    },
    "leo": {
        "descricao_pt": "Jovem brasileiro, luminoso e super expressivo (Léo)",
        "descricao_en": "Young, bright, sparkling expressive male (Léo)",
        "pt_blend": [("pm_santa", 0.65), ("pm_alex", 0.35)],
        "pt_speed": 1.05,
        "en_blend": [("am_puck", 0.45), ("am_fenrir", 0.35), ("bm_fable", 0.20)],
        "en_speed": 1.05,
    },
    "rosa": {
        "descricao_pt": "Senhora idosa brasileira, contralto grave e carinhosa (Dona Rosa)",
        "descricao_en": "Rich, deeper warm elder female alto (Dona Rosa)",
        "pt_blend": [("pf_dora", 1.00)],
        "pt_speed": 0.89,
        "en_blend": [("af_kore", 0.55), ("af_aoede", 0.25), ("bf_emma", 0.20)],
        "en_speed": 0.89,
    },
    "zuri": {
        "descricao_pt": "Ágil, andrógino e vibrante em português brasileiro (Zuri)",
        "descricao_en": "Agile, punchy, non-binary sprinter (Zuri)",
        "pt_blend": [("pf_dora", 0.62), ("pm_santa", 0.38)],
        "pt_speed": 1.13,
        "en_blend": [("af_sky", 0.40), ("am_liam", 0.20), ("af_nova", 0.40)],
        "en_speed": 1.12,
    },
    "maya": {
        "descricao_pt": "Jovem brasileira radiante, forte e empolgante (Maya)",
        "descricao_en": "Bright, joyful, bold female athlete (Maya)",
        "pt_blend": [("pf_dora", 1.00)],
        "pt_speed": 1.04,
        "en_blend": [("af_heart", 0.50), ("af_bella", 0.30), ("bf_isabella", 0.20)],
        "en_speed": 1.04,
    },
}

_WORKER_KOKORO = None
_WORKER_BLENDS = None
_WORKER_TMP = None


def preparar_texto_para_tts(texto: str, lang: str) -> str:
    """Ajusta pontuação e siglas para prosódia mais natural no Kokoro + eSpeak-ng."""
    t = texto.strip()
    t = t.replace("’", "'").replace("“", '"').replace("”", '"')
    # Travessões viram vírgulas suaves para pausa natural sem corte seco
    t = re.sub(r"\s*[—–]\s*", ", ", t)
    if lang == "pt":
        t = re.sub(r"\s*=\s*", ", significa ", t)
        t = re.sub(r"\bXP\b", "xis pê", t)
        t = re.sub(r"\b2×\b", "duas vezes", t)
        t = t.replace("%", " por cento")
        for pat, rep in [
            (r"\bglow-up\b", "glôu âp"),
            (r"\bskincare\b", "isquinquér"),
            (r"\blevel up\b", "lével âp"),
            (r"\bpit stop\b", "pít istópe"),
            (r"\bfreeze\b", "frize"),
            (r"\bsprint\b", "isprinte"),
            (r"\bboost\b", "buste"),
            (r"\bquest\b", "quéste"),
            (r"\bcore\b", "cór"),
            (r"\bshow\b", "xôu"),
            (r"\bvibe\b", "vaibe"),
            (r"\bboom\b", "bum"),
            (r"\bglamour\b", "glamur"),
        ]:
            t = re.sub(pat, rep, t, flags=re.IGNORECASE)
    else:
        t = re.sub(r"\s*=\s*", " means ", t)
        t = re.sub(r"\bXP\b", "X P", t)
        t = re.sub(r"\b2×\b", "two times", t)
        t = t.replace("%", " percent")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def _init_worker(model_path: str, voices_path: str):
    global _WORKER_KOKORO, _WORKER_BLENDS, _WORKER_TMP
    import numpy as np
    import onnxruntime as ort
    from kokoro_onnx import Kokoro

    so = ort.SessionOptions()
    so.intra_op_num_threads = 1
    so.inter_op_num_threads = 1
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    sess = ort.InferenceSession(model_path, sess_options=so, providers=["CPUExecutionProvider"])
    _WORKER_KOKORO = Kokoro.from_session(sess, voices_path)
    _WORKER_BLENDS = {}
    for cid, cfg in PERFIS_COACH.items():
        for lang in ("pt", "en"):
            spec = cfg[f"{lang}_blend"]
            v = None
            total = 0.0
            for nome, peso in spec:
                arr = _WORKER_KOKORO.get_voice_style(nome)
                v = arr * peso if v is None else v + arr * peso
                total += peso
            _WORKER_BLENDS[(cid, lang)] = (v / total).astype(np.float32)
    _WORKER_TMP = tempfile.mkdtemp(prefix="trilha-tts-w-")


def _processar_item(item: dict) -> dict:
    import soundfile as sf

    cid = item["coachId"]
    lang = item["lang"]
    fid = item["id"]
    hash_parte = fid.split(":")[-1]
    rel_path = f"audio/vozes/{lang}/{cid}/{hash_parte}.mp3"
    out_path = RAIZ / rel_path
    if out_path.exists() and out_path.stat().st_size >= 2048:
        return {
            "id": fid,
            "coachId": cid,
            "lang": lang,
            "relPath": rel_path,
            "bytes": out_path.stat().st_size,
            "dur": 0.0,
        }
    out_path.parent.mkdir(parents=True, exist_ok=True)

    texto_tts = preparar_texto_para_tts(item["text"], lang)
    kokoro_lang = "en-us" if lang == "en" else "pt-br"
    speed = PERFIS_COACH[cid][f"{lang}_speed"]
    voice_vec = _WORKER_BLENDS[(cid, lang)]

    samples, sr = _WORKER_KOKORO.create(texto_tts, voice=voice_vec, speed=speed, lang=kokoro_lang)

    wav_tmp = Path(_WORKER_TMP) / f"{lang}_{cid}_{hash_parte}.wav"
    sf.write(str(wav_tmp), samples, sr)

    filtro = (
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,"
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08,"
        "areverse,"
        "highpass=f=70,"
        "loudnorm=I=-16:TP=-1.5:LRA=9,"
        "afade=t=in:st=0:d=0.012"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(wav_tmp),
            "-af",
            filtro,
            "-ac",
            "1",
            "-ar",
            "24000",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(out_path),
        ],
        check=True,
    )
    try:
        wav_tmp.unlink()
    except OSError:
        pass

    dur = round(len(samples) / sr, 2)
    return {
        "id": fid,
        "coachId": cid,
        "lang": lang,
        "relPath": rel_path,
        "bytes": out_path.stat().st_size,
        "dur": dur,
    }


def carregar_falas_via_node() -> list[dict]:
    cmd = [
        "node",
        "-e",
        (
            "import('./js/data/falas.js').then(m => {"
            "  const out = [...m.listarTodasFalas({lang:'pt'}), ...m.listarTodasFalas({lang:'en'})];"
            "  process.stdout.write(JSON.stringify(out));"
            "});"
        ),
    ]
    res = subprocess.run(cmd, cwd=str(RAIZ), check=True, capture_output=True, text=True)
    return json.loads(res.stdout)


def escrever_manifesto(resultados: list[dict]):
    mapa = {}
    total_bytes = 0
    for r in sorted(resultados, key=lambda x: x["id"]):
        mapa[r["id"]] = r["relPath"]
        total_bytes += r["bytes"]

    meta_coaches = {}
    for cid, cfg in PERFIS_COACH.items():
        meta_coaches[cid] = {
            "engine": "Kokoro-82M v1.0 (Apache 2.0)",
            "ptBlend": "+".join(f"{n}({w:.2f})" for n, w in cfg["pt_blend"]),
            "ptSpeed": cfg["pt_speed"],
            "enBlend": "+".join(f"{n}({w:.2f})" for n, w in cfg["en_blend"]),
            "enSpeed": cfg["en_speed"],
            "descPt": cfg["descricao_pt"],
            "descEn": cfg["descricao_en"],
        }

    linhas = [
        "// Manifesto gerado automaticamente por scripts/gerar_vozes.py",
        "// Áudios pré-gerados com Kokoro-82M v1.0 (FOSS, Apache 2.0) e masterizados em MP3 48 kbps 24 kHz.",
        "",
        f"export const METADADOS_VOZES = {json.dumps(meta_coaches, ensure_ascii=False, indent=2)};",
        "",
        f"export const TOTAL_AUDIOS_SALVOS = {len(mapa)};",
        f"export const TAMANHO_AUDIOS_BYTES = {total_bytes};",
        "",
        "export const ARQUIVOS_VOZ = {",
    ]
    for fid, rel in mapa.items():
        linhas.append(f"  {json.dumps(fid)}: {json.dumps(rel)},")
    linhas.append("};")
    linhas.append("")
    linhas.append("export function arquivoVozPorId(id) {")
    linhas.append("  return ARQUIVOS_VOZ[id] || null;")
    linhas.append("}")
    linhas.append("")

    SAIDA_MANIFESTO.write_text("\n".join(linhas), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", default="/tmp/kokoro")
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    model_path = str(Path(args.model_dir) / "kokoro-v1.0.onnx")
    voices_path = str(Path(args.model_dir) / "voices-v1.0.bin")

    falas = carregar_falas_via_node()
    if args.limit > 0:
        falas = falas[: args.limit]
    total = len(falas)
    print(f"Gerando {total} áudios com Kokoro-82M ({args.workers} workers)...", flush=True)

    t0 = time.time()
    resultados = []
    with concurrent.futures.ProcessPoolExecutor(
        max_workers=args.workers,
        initializer=_init_worker,
        initargs=(model_path, voices_path),
    ) as ex:
        for i, res in enumerate(ex.map(_processar_item, falas, chunksize=1), 1):
            resultados.append(res)
            if i % 30 == 0 or i == total:
                elapsed = time.time() - t0
                mb = sum(r["bytes"] for r in resultados) / (1024 * 1024)
                print(f"  [{i:3d}/{total}] {mb:5.2f} MB em {elapsed:5.1f}s", flush=True)

    escrever_manifesto(resultados)
    mb_total = sum(r["bytes"] for r in resultados) / (1024 * 1024)
    print(f"Concluído! {len(resultados)} arquivos MP3 ({mb_total:.2f} MB) + manifesto em {SAIDA_MANIFESTO.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
