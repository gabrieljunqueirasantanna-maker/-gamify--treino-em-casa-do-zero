// Servidor local do app Trilha com serviço FOSS dual-engine de estúdio:
// - Português (pt-BR): modelos nativos Piper VITS pt_BR via @pipedog/piper + @echogarden/espeak-ng-emscripten
// - Inglês (en-US): Kokoro-82M v1.0 (Apache 2.0) via @pipedog/kokoro
// - Masterização FFmpeg limpa (zero rubberband, zero clipping, MP3 mono 24 kHz 64 kbps)
// - Cache persistente em audio/vozes/<lang>/<coach>/<hash>.mp3.

process.env.PIPEDOG_LOG_LEVEL ??= 'WARNING';

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createWriteStream } from 'node:fs';
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { Kokoro } from '@pipedog/kokoro';
import { PiperVoice, SynthesisConfig } from '@pipedog/piper/piper_voice';
import { idFala } from '../js/data/falas.js';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORTA = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PASTA_VOZES = join(RAIZ, 'audio', 'vozes');
const PASTA_KOKORO = process.env.KOKORO_MODEL_DIR
  ? resolve(process.env.KOKORO_MODEL_DIR)
  : join(RAIZ, '.cache', 'kokoro');
const PASTA_PIPER = process.env.PIPER_MODEL_DIR
  ? resolve(process.env.PIPER_MODEL_DIR)
  : join(RAIZ, '.cache', 'piper');

const ARQ_KOKORO_MODELO = join(PASTA_KOKORO, 'kokoro-v1.0.int8.onnx');
const ARQ_KOKORO_VOZES = join(PASTA_KOKORO, 'voices-v1.0.bin');
const URL_KOKORO_MODELO = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx';
const URL_KOKORO_VOZES = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin';

const MODELOS_PIPER_PT = {
  cadu: {
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx',
    jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx.json',
  },
  jeff: {
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/jeff/medium/pt_BR-jeff-medium.onnx',
    jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/jeff/medium/pt_BR-jeff-medium.onnx.json',
  },
  faber: {
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx',
    jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx.json',
  },
  edresson: {
    onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/edresson/medium/pt_BR-edresson-medium.onnx',
    jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/edresson/medium/pt_BR-edresson-medium.onnx.json',
  },
  dii: {
    onnxUrl: 'https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_dii/resolve/main/dii_pt-BR.onnx',
    jsonUrl: 'https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_dii/resolve/main/dii_pt-BR.onnx.json',
  },
  helena: {
    onnxUrl: 'https://huggingface.co/brunodbarros/piper-tts-pt_BR-helena-medium/resolve/main/pt_BR-helena-medium.onnx',
    jsonUrl: 'https://huggingface.co/brunodbarros/piper-tts-pt_BR-helena-medium/resolve/main/pt_BR-helena-medium.onnx.json',
  },
};

const COACHES_VALIDOS = new Set(['tico', 'kaito', 'leo', 'rosa', 'zuri', 'maya']);
const IDIOMAS_VALIDOS = new Set(['pt', 'en']);

// Perfis nativos distintos por idioma e coach — ZERO pitch-shifter (rubberband)
// para evitar distorção metálica nas vozes graves e preservar clareza natural.
const PERFIS_COACH = {
  tico: {
    ptModelo: 'cadu',
    ptLengthScale: 1.03,
    ptAf: 'highpass=f=65,equalizer=f=220:width_type=o:width=1.4:g=1.2',
    enBlend: [['bm_lewis', 0.45], ['am_onyx', 0.4], ['am_michael', 0.15]],
    enSpeed: 0.95,
    enAf: 'highpass=f=65,equalizer=f=200:width_type=o:width=1.4:g=1.2',
  },
  kaito: {
    ptModelo: 'jeff',
    ptLengthScale: 1.1,
    ptAf: 'highpass=f=70,treble=g=-1.2:f=4600',
    enBlend: [['bm_daniel', 0.4], ['jm_kumo', 0.35], ['am_onyx', 0.25]],
    enSpeed: 0.89,
    enAf: 'highpass=f=70,treble=g=-1.0:f=4600',
  },
  leo: {
    ptModelo: 'faber',
    ptLengthScale: 0.91,
    ptAf: 'highpass=f=75,equalizer=f=2600:width_type=o:width=1.4:g=1.4',
    enBlend: [['am_puck', 0.45], ['am_fenrir', 0.35], ['bm_fable', 0.2]],
    enSpeed: 1.05,
    enAf: 'highpass=f=75,treble=g=1.4:f=4200',
  },
  rosa: {
    ptModelo: 'dii',
    ptLengthScale: 1.08,
    ptAf: 'highpass=f=75,equalizer=f=260:width_type=o:width=1.3:g=1.4,treble=g=-2.0:f=4600',
    enBlend: [['af_kore', 0.6], ['bf_emma', 0.25], ['af_aoede', 0.15]],
    enSpeed: 0.89,
    enAf: 'highpass=f=75,equalizer=f=250:width_type=o:width=1.3:g=1.6,treble=g=-2.0:f=4800',
  },
  zuri: {
    ptModelo: 'edresson',
    ptLengthScale: 0.78,
    ptAf: 'highpass=f=80,equalizer=f=3000:width_type=o:width=1.5:g=1.3',
    enBlend: [['af_sky', 0.4], ['af_nova', 0.4], ['am_liam', 0.2]],
    enSpeed: 1.12,
    enAf: 'highpass=f=80,treble=g=1.4:f=3600',
  },
  maya: {
    ptModelo: 'helena',
    ptLengthScale: 0.93,
    ptAf: 'highpass=f=85,equalizer=f=2800:width_type=o:width=1.4:g=1.4',
    enBlend: [['af_heart', 0.5], ['af_bella', 0.3], ['bf_isabella', 0.2]],
    enSpeed: 1.04,
    enAf: 'highpass=f=85,equalizer=f=2800:width_type=o:width=1.4:g=1.4',
  },
};

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const FILTRO_SILENCIO = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08,areverse';
const FILTRO_MASTER_FINAL = 'alimiter=limit=0.89:level=false:attack=5:release=50,afade=t=in:st=0:d=0.01';

let motorKokoro = null;
let promessaKokoro = null;
const vozesPiper = new Map();
const promessasPiper = new Map();

let estadoMotor = 'iniciando'; // iniciando | baixando | carregando | pronto | erro
let erroMotor = null;
const blendsCache = new Map();
let filaSintese = Promise.resolve();

function prepararTextoParaTts(texto, lang) {
  let t = String(texto || '').trim();
  t = t.replaceAll('’', "'").replaceAll('“', '"').replaceAll('”', '"');
  t = t.replace(/\s*[—–]\s*/g, ', ');
  if (lang === 'pt') {
    t = t.replace(/\s*=\s*/g, ', significa ');
    t = t.replace(/\bXP\b/g, 'xis pê');
    t = t.replace(/\b2×\b/g, 'duas vezes');
    t = t.replaceAll('%', ' por cento');
    // Adapta estrangeirismos para fonética natural do português brasileiro no eSpeak-ng pt-br
    t = t.replace(/\bglow-up\b/gi, 'glôu âp');
    t = t.replace(/\bskincare\b/gi, 'isquinquér');
    t = t.replace(/\blevel up\b/gi, 'lével âp');
    t = t.replace(/\bpit stop\b/gi, 'pít istópe');
    t = t.replace(/\bfreeze\b/gi, 'frize');
    t = t.replace(/\bsprint\b/gi, 'isprinte');
    t = t.replace(/\bboost\b/gi, 'buste');
    t = t.replace(/\bquest\b/gi, 'quéste');
    t = t.replace(/\bcore\b/gi, 'cór');
    t = t.replace(/\bshow\b/gi, 'xôu');
    t = t.replace(/\bvibe\b/gi, 'vaibe');
    t = t.replace(/\bboom\b/gi, 'bum');
    t = t.replace(/\bglamour\b/gi, 'glamur');
    t = t.replace(/\brep\b/gi, 'répi');
  } else {
    t = t.replace(/\s*=\s*/g, ' means ');
    t = t.replace(/\bXP\b/g, 'X P');
    t = t.replace(/\b2×\b/g, 'two times');
    t = t.replaceAll('%', ' percent');
  }
  return t.replace(/\s+/g, ' ').trim();
}

async function existeArquivoValido(caminho, minBytes = 512) {
  try {
    const info = await stat(caminho);
    return info.isFile() && info.size >= minBytes;
  } catch {
    return false;
  }
}

async function baixarArquivo(url, destino, pastaBase) {
  await mkdir(pastaBase, { recursive: true });
  const resp = await fetch(url);
  if (!resp.ok || !resp.body) throw new Error(`HTTP ${resp.status} ao baixar ${url}`);
  const tmp = `${destino}.part`;
  await pipeline(Readable.fromWeb(resp.body), createWriteStream(tmp));
  await rename(tmp, destino);
}

function construirBlend(kokoro, coachId) {
  const chave = `${coachId}:en`;
  if (blendsCache.has(chave)) return blendsCache.get(chave);
  const cfg = PERFIS_COACH[coachId] || PERFIS_COACH.leo;

  let data = null;
  let shape = null;
  let soma = 0;
  for (const [nome, peso] of cfg.enBlend) {
    const vec = kokoro.getVoiceStyle(nome);
    if (!vec) continue;
    if (!data) {
      data = new Float32Array(vec.data.length);
      shape = [...vec.shape];
    }
    for (let i = 0; i < data.length; i += 1) {
      data[i] += vec.data[i] * peso;
    }
    soma += peso;
  }
  if (!data || !soma) throw new Error(`Blend en-US inválido para ${coachId}`);
  for (let i = 0; i < data.length; i += 1) data[i] /= soma;
  const blend = { data, shape };
  blendsCache.set(chave, blend);
  return blend;
}

async function garantirKokoro() {
  if (motorKokoro) return motorKokoro;
  if (promessaKokoro) return promessaKokoro;

  promessaKokoro = (async () => {
    try {
      const temModelo = await existeArquivoValido(ARQ_KOKORO_MODELO, 10_000_000);
      const temVozes = await existeArquivoValido(ARQ_KOKORO_VOZES, 1_000_000);
      if (!temModelo || !temVozes) {
        estadoMotor = 'baixando';
        if (!temModelo) await baixarArquivo(URL_KOKORO_MODELO, ARQ_KOKORO_MODELO, PASTA_KOKORO);
        if (!temVozes) await baixarArquivo(URL_KOKORO_VOZES, ARQ_KOKORO_VOZES, PASTA_KOKORO);
      }

      estadoMotor = 'carregando';
      const kokoro = await Kokoro.load(ARQ_KOKORO_MODELO, ARQ_KOKORO_VOZES);
      for (const cid of COACHES_VALIDOS) construirBlend(kokoro, cid);
      motorKokoro = kokoro;
      estadoMotor = 'pronto';
      erroMotor = null;
      console.log('Kokoro-82M v1.0 (en-US) pronto.');
      return kokoro;
    } catch (err) {
      estadoMotor = 'erro';
      erroMotor = err?.message || String(err);
      promessaKokoro = null;
      console.error('Erro ao inicializar Kokoro-82M:', erroMotor);
      throw err;
    }
  })();

  return promessaKokoro;
}

async function garantirPiper(modeloId) {
  if (vozesPiper.has(modeloId)) return vozesPiper.get(modeloId);
  if (promessasPiper.has(modeloId)) return promessasPiper.get(modeloId);

  const spec = MODELOS_PIPER_PT[modeloId];
  if (!spec) throw new Error(`Modelo Piper pt_BR desconhecido: ${modeloId}`);

  const p = (async () => {
    try {
      const arqOnnx = join(PASTA_PIPER, `${modeloId}.onnx`);
      const arqJson = join(PASTA_PIPER, `${modeloId}.onnx.json`);
      const temOnnx = await existeArquivoValido(arqOnnx, 5_000_000);
      const temJson = await existeArquivoValido(arqJson, 500);
      if (!temOnnx || !temJson) {
        estadoMotor = 'baixando';
        if (!temOnnx) await baixarArquivo(spec.onnxUrl, arqOnnx, PASTA_PIPER);
        if (!temJson) await baixarArquivo(spec.jsonUrl, arqJson, PASTA_PIPER);
      }
      if (!vozesPiper.size && !motorKokoro) estadoMotor = 'carregando';
      const voice = await PiperVoice.load(arqOnnx);
      vozesPiper.set(modeloId, voice);
      estadoMotor = 'pronto';
      erroMotor = null;
      return voice;
    } catch (err) {
      promessasPiper.delete(modeloId);
      erroMotor = err?.message || String(err);
      console.error(`Erro ao carregar modelo Piper ${modeloId}:`, erroMotor);
      throw err;
    }
  })();

  promessasPiper.set(modeloId, p);
  return p;
}

async function sintetizarPiperPt(modeloId, texto, lengthScale) {
  const voice = await garantirPiper(modeloId);
  const synConfig = new SynthesisConfig({
    lengthScale,
    noiseScale: 0.5,
    noiseWScale: 0.35,
    normalizeAudio: false,
    volume: 1.0,
  });

  const partes = [];
  let sampleRate = voice.config.sampleRate || 22050;
  for await (const ch of voice.synthesize(texto, synConfig)) {
    sampleRate = ch.sampleRate || sampleRate;
    partes.push(ch.audioFloatArray);
  }
  if (!partes.length) throw new Error('Piper retornou áudio vazio');

  const pausaSamples = Math.round(sampleRate * 0.14);
  const total = partes.reduce((s, arr, idx) => s + arr.length + (idx > 0 ? pausaSamples : 0), 0);
  const merged = new Float32Array(total);
  let pos = 0;
  for (let i = 0; i < partes.length; i += 1) {
    if (i > 0) pos += pausaSamples;
    merged.set(partes[i], pos);
    pos += partes[i].length;
  }
  return [merged, sampleRate];
}

async function preAquecerMotores() {
  try {
    await garantirPiper('faber');
    await garantirPiper('helena');
    console.log('Motores Piper pt_BR iniciais prontos.');
  } catch (err) {
    console.error('Aviso no pré-aquecimento Piper:', err?.message || err);
  }
}

function normalizarFalaFloat(samples) {
  let somaAtiva = 0;
  let qtdAtiva = 0;
  let somaTotal = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = samples[i];
    const sq = v * v;
    somaTotal += sq;
    if (Math.abs(v) > 0.008) {
      somaAtiva += sq;
      qtdAtiva += 1;
    }
  }
  const rms = qtdAtiva > 200 ? Math.sqrt(somaAtiva / qtdAtiva) : Math.sqrt(somaTotal / Math.max(1, samples.length));
  if (rms < 1e-5) return samples;
  const ganhoAlvo = Math.min(12, Math.max(0.25, 0.14 / rms));
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    out[i] = samples[i] * ganhoAlvo;
  }
  return out;
}

function masterizarMp3(samples, sampleRate, filtroPerfil = '') {
  const normalizado = normalizarFalaFloat(samples);
  const filtro = [FILTRO_SILENCIO, filtroPerfil, FILTRO_MASTER_FINAL].filter(Boolean).join(',');
  return new Promise((resolveMp3, rejectMp3) => {
    const pcm = Buffer.from(normalizado.buffer, normalizado.byteOffset, normalizado.byteLength);
    const ff = spawn('ffmpeg', [
      '-y',
      '-loglevel', 'error',
      '-f', 'f32le',
      '-ar', String(sampleRate),
      '-ac', '1',
      '-i', 'pipe:0',
      '-af', filtro,
      '-ac', '1',
      '-ar', '24000',
      '-codec:a', 'libmp3lame',
      '-b:a', '64k',
      '-f', 'mp3',
      'pipe:1',
    ], { stdio: ['pipe', 'pipe', 'pipe'] });

    const out = [];
    const err = [];
    ff.stdout.on('data', (c) => out.push(c));
    ff.stderr.on('data', (c) => err.push(c));
    ff.on('error', rejectMp3);
    ff.on('close', (code) => {
      if (code === 0) {
        resolveMp3(Buffer.concat(out));
      } else {
        rejectMp3(new Error(`FFmpeg saiu com código ${code}: ${Buffer.concat(err).toString('utf8').slice(0, 200)}`));
      }
    });
    ff.stdin.on('error', () => { /* ffmpeg pode encerrar cedo */ });
    ff.stdin.end(pcm);
  });
}

function caminhoSeguroVoz(coachId, lang, text) {
  const fid = idFala(coachId, lang, text);
  const hash = fid.split(':').pop();
  if (!/^[a-z0-9]{1,16}$/.test(hash)) throw new Error('HASH_INVALIDO');
  const arquivo = resolve(PASTA_VOZES, lang, coachId, `${hash}.mp3`);
  if (!arquivo.startsWith(PASTA_VOZES + sep)) throw new Error('CAMINHO_INVALIDO');
  return { fid, hash, arquivo, relPath: `audio/vozes/${lang}/${coachId}/${hash}.mp3` };
}

function enfileirarSintese(fn) {
  const proxima = filaSintese.then(fn, fn);
  filaSintese = proxima.catch(() => {});
  return proxima;
}

async function listarCacheDisco() {
  const porCoach = {};
  const ids = [];
  for (const lang of IDIOMAS_VALIDOS) {
    porCoach[lang] = {};
    for (const cid of COACHES_VALIDOS) {
      const dir = join(PASTA_VOZES, lang, cid);
      let hashes = [];
      try {
        const entradas = await readdir(dir);
        hashes = entradas
          .filter((n) => n.endsWith('.mp3'))
          .map((n) => n.slice(0, -4))
          .filter((h) => /^[a-z0-9]{1,16}$/.test(h));
      } catch {
        hashes = [];
      }
      porCoach[lang][cid] = hashes.length;
      for (const h of hashes) ids.push(`${cid}:${lang}:${h}`);
    }
  }
  return { ids, porCoach, total: ids.length };
}

async function gerarOuLerVoz({ coachId, lang, text }) {
  const { fid, arquivo, relPath } = caminhoSeguroVoz(coachId, lang, text);
  if (await existeArquivoValido(arquivo, 1024)) {
    const mp3 = await readFile(arquivo);
    return { mp3, cache: 'disk', fid, relPath };
  }

  return enfileirarSintese(async () => {
    // Recheca depois de aguardar na fila (evita síntese duplicada).
    if (await existeArquivoValido(arquivo, 1024)) {
      const mp3 = await readFile(arquivo);
      return { mp3, cache: 'disk', fid, relPath };
    }

    const cfg = PERFIS_COACH[coachId] || PERFIS_COACH.leo;
    const textoTts = prepararTextoParaTts(text, lang);
    let samples;
    let sampleRate;
    let filtroPerfil;

    if (lang === 'en') {
      const kokoro = await garantirKokoro();
      const voice = construirBlend(kokoro, coachId);
      [samples, sampleRate] = await kokoro.create(textoTts, {
        voice,
        speed: cfg.enSpeed,
        lang: 'en-us',
      });
      filtroPerfil = cfg.enAf;
    } else {
      [samples, sampleRate] = await sintetizarPiperPt(cfg.ptModelo, textoTts, cfg.ptLengthScale);
      filtroPerfil = cfg.ptAf;
    }

    const mp3 = await masterizarMp3(samples, sampleRate, filtroPerfil);
    await mkdir(resolve(PASTA_VOZES, lang, coachId), { recursive: true });
    const tmp = `${arquivo}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(tmp, mp3);
    try {
      await rename(tmp, arquivo);
    } catch (err) {
      await unlink(tmp).catch(() => {});
      throw err;
    }
    return { mp3, cache: 'miss', fid, relPath };
  });
}

function enviarJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function lerJsonBody(req, limiteBytes = 8192) {
  return new Promise((resolveBody, rejectBody) => {
    let total = 0;
    const partes = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limiteBytes) {
        rejectBody(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      partes.push(chunk);
    });
    req.on('end', () => {
      try {
        resolveBody(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'));
      } catch {
        rejectBody(new Error('INVALID_JSON'));
      }
    });
    req.on('error', rejectBody);
  });
}

const servidor = createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, 'http://local');
    const caminho = decodeURIComponent(urlObj.pathname);

    if (caminho === '/api/tts/status' && req.method === 'GET') {
      const cache = await listarCacheDisco();
      enviarJson(res, 200, {
        ok: true,
        disponivel: estadoMotor !== 'erro',
        estado: estadoMotor,
        erro: erroMotor,
        engine: 'Piper VITS pt_BR + Kokoro-82M en-US (FOSS)',
        idiomas: ['pt-BR', 'en-US'],
        cacheDisco: cache.porCoach,
        totalCacheDisco: cache.total,
      });
      return;
    }

    if (caminho === '/api/tts/cache' && req.method === 'GET') {
      const cache = await listarCacheDisco();
      enviarJson(res, 200, { ok: true, ...cache });
      return;
    }

    if (caminho === '/api/tts' && req.method === 'POST') {
      let body;
      try {
        body = await lerJsonBody(req);
      } catch (err) {
        enviarJson(res, err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { ok: false, erro: 'Requisição inválida.' });
        return;
      }

      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const langRaw = typeof body.lang === 'string' ? body.lang.toLowerCase() : 'pt';
      const lang = langRaw.startsWith('en') ? 'en' : 'pt';
      const coachId = typeof body.coachId === 'string' && COACHES_VALIDOS.has(body.coachId) ? body.coachId : null;

      if (!coachId) {
        enviarJson(res, 400, { ok: false, erro: 'Coach inválido.' });
        return;
      }
      if (!text || text.length > 400) {
        enviarJson(res, 400, { ok: false, erro: 'Texto vazio ou longo demais (máx. 400 caracteres).' });
        return;
      }

      try {
        const { mp3, cache, fid, relPath } = await gerarOuLerVoz({ coachId, lang, text });
        res.writeHead(200, {
          'Content-Type': 'audio/mpeg',
          'Content-Length': mp3.length,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-TTS-Cache': cache,
          'X-TTS-Id': fid,
          'X-TTS-Path': relPath,
        });
        res.end(mp3);
      } catch (err) {
        console.error('Erro em /api/tts:', err?.message || err);
        enviarJson(res, 502, {
          ok: false,
          erro: err?.message || 'Falha ao gerar fala do coach.',
        });
      }
      return;
    }

    let arquivo = normalize(join(RAIZ, caminho));
    if (arquivo !== RAIZ && !arquivo.startsWith(RAIZ + sep)) {
      res.writeHead(403).end('Proibido');
      return;
    }
    const info = await stat(arquivo).catch(() => null);
    if (info?.isDirectory()) arquivo = join(arquivo, 'index.html');
    const conteudo = await readFile(arquivo);
    const mime = TIPOS[extname(arquivo)] || 'application/octet-stream';
    const ehAudioVoz = caminho.startsWith('/audio/vozes/') && extname(arquivo) === '.mp3';
    if (ehAudioVoz) {
      const total = conteudo.length;
      const range = req.headers.range;
      if (range && range.startsWith('bytes=')) {
        const [iniStr, fimStr] = range.slice(6).split('-');
        const ini = Math.max(0, Number(iniStr) || 0);
        const fim = Math.min(total - 1, fimStr ? Number(fimStr) : total - 1);
        if (ini <= fim && ini < total) {
          const fatia = conteudo.subarray(ini, fim + 1);
          res.writeHead(206, {
            'Content-Type': mime,
            'Content-Length': fatia.length,
            'Content-Range': `bytes ${ini}-${fim}/${total}`,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000, immutable',
          });
          res.end(fatia);
          return;
        }
      }
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': total,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      res.end(conteudo);
      return;
    }
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
    res.end(conteudo);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado');
  }
});

servidor.listen(PORTA, HOST, () => {
  console.log(`Trilha rodando em http://${HOST}:${PORTA}`);
  // Pré-aquece os motores iniciais logo após subir a porta 3000 para resposta rápida no 1º clique.
  setTimeout(() => {
    preAquecerMotores().catch(() => {});
  }, 150);
});
