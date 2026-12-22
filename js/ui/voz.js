// Motor de voz FOSS dual-engine sob demanda via /api/tts:
// Piper VITS pt_BR (português brasileiro nativo) + Kokoro-82M v1.0 (en-US).
// Cada fala gerada é salva automaticamente no disco do servidor e no Cache Storage
// do navegador para reprodução instantânea e offline. Também permite gerar e
// colocar em cache todas as falas de um coach específico (ou de todos).

import { obter } from '../core/armazem.js';
import { idiomaDe } from '../core/i18n.js';
import { VOZ_COACH, idFala, listarTodasFalas } from '../data/falas.js';
import { METADADOS_VOZES } from '../data/vozes_manifesto.js';
import { definirDuckingVoz, stingerCoach } from './som.js';

const CACHE_VOZ = 'trilha-audio-vozes-v3';

let audioAtual = null;
let urlBlobAtual = null;
let abortFalaAtual = null;
let falanteAtualEl = null;

let emDownload = false;
let alvoDownload = null; // null | 'all' | coachId
let cancelarDownload = false;
let abortDownload = null;

const ouvintesEstado = new Set();

export function observarVoz(fn) {
  ouvintesEstado.add(fn);
  return () => ouvintesEstado.delete(fn);
}

function notificarEstado(info) {
  for (const fn of ouvintesEstado) {
    try {
      fn(info);
    } catch {
      /* ignora */
    }
  }
}

function marcarFalante(el, falando, carregando = false) {
  if (falanteAtualEl && falanteAtualEl !== el) {
    falanteAtualEl.classList.remove('tq-falando', 'tq-gerando-voz');
  }
  falanteAtualEl = falando || carregando ? el : null;
  if (el) {
    el.classList.toggle('tq-falando', Boolean(falando));
    el.classList.toggle('tq-gerando-voz', Boolean(carregando));
  }
}

export function vozAtiva() {
  const cfg = obter()?.config;
  if (!cfg) return true;
  if (cfg.vozCoaches === false) return false;
  return true;
}

export function pararFala() {
  if (abortFalaAtual) {
    try {
      abortFalaAtual.abort();
    } catch {
      /* ignora */
    }
    abortFalaAtual = null;
  }
  if (audioAtual) {
    try {
      audioAtual.pause();
      audioAtual.currentTime = 0;
    } catch {
      /* ignora */
    }
    audioAtual = null;
  }
  if (urlBlobAtual) {
    try {
      URL.revokeObjectURL(urlBlobAtual);
    } catch {
      /* ignora */
    }
    urlBlobAtual = null;
  }
  definirDuckingVoz(false);
  marcarFalante(falanteAtualEl, false, false);
  notificarEstado({ falando: false, carregando: false });
}

export function relPathDeFala(coachId, lang, text) {
  const idioma = lang === 'en' ? 'en' : 'pt';
  const cid = typeof coachId === 'string' ? coachId : coachId?.id || 'leo';
  const fid = idFala(cid, idioma, text);
  const hash = fid.split(':').pop();
  return `audio/vozes/${idioma}/${cid}/${hash}.mp3`;
}

function urlAbsoluta(relPath) {
  return new URL(relPath, window.location.href).pathname;
}

async function abrirCache() {
  if (!('caches' in window)) return null;
  try {
    return await caches.open(CACHE_VOZ);
  } catch {
    return null;
  }
}

export async function checarStatusTts() {
  try {
    const resp = await fetch('/api/tts/status', { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return {
      ok: Boolean(data.ok),
      disponivel: Boolean(data.disponivel),
      estado: data.estado || 'pronto',
      erro: data.erro || null,
      engine: data.engine || 'Piper VITS pt_BR + Kokoro-82M en-US (FOSS)',
      cacheDisco: data.cacheDisco || {},
      totalCacheDisco: Number(data.totalCacheDisco) || 0,
    };
  } catch {
    return {
      ok: false,
      disponivel: false,
      estado: 'offline',
      erro: null,
      engine: 'Piper VITS pt_BR + Kokoro-82M en-US (FOSS)',
      cacheDisco: {},
      totalCacheDisco: 0,
    };
  }
}

async function chavesBrowserCache() {
  const cache = await abrirCache();
  if (!cache) return new Set();
  try {
    const keys = await cache.keys();
    return new Set(keys.map((r) => new URL(r.url).pathname));
  } catch {
    return new Set();
  }
}

async function idsServerCache() {
  try {
    const resp = await fetch('/api/tts/cache', { cache: 'no-store' });
    if (!resp.ok) return new Set();
    const data = await resp.json();
    return new Set(Array.isArray(data.ids) ? data.ids : []);
  } catch {
    return new Set();
  }
}

export async function estatisticasCacheVoz({ coachId = null, lang = null } = {}) {
  const idioma = lang || idiomaDe(obter());
  const lista = listarTodasFalas({ coachId, lang: idioma });
  const [browserSet, serverSet] = await Promise.all([chavesBrowserCache(), idsServerCache()]);
  let emCache = 0;
  let noServidor = 0;
  for (const item of lista) {
    const rel = relPathDeFala(item.coachId, idioma, item.text);
    const noNavegador = browserSet.has(urlAbsoluta(rel));
    const noDisco = serverSet.has(item.id);
    if (noNavegador) emCache += 1;
    if (noDisco || noNavegador) noServidor += 1;
  }
  return {
    emCache,
    noServidor,
    total: lista.length,
    engine: 'Piper VITS pt_BR + Kokoro-82M en-US (FOSS)',
  };
}

export async function estatisticasCachePorCoach(lang = null) {
  const idioma = lang || idiomaDe(obter());
  const [browserSet, serverSet] = await Promise.all([chavesBrowserCache(), idsServerCache()]);
  const resultado = {};
  let totalGeral = 0;
  let emCacheGeral = 0;
  let noServidorGeral = 0;

  for (const cid of Object.keys(VOZ_COACH)) {
    const lista = listarTodasFalas({ coachId: cid, lang: idioma });
    let emCache = 0;
    let noServidor = 0;
    for (const item of lista) {
      const rel = relPathDeFala(cid, idioma, item.text);
      const noNavegador = browserSet.has(urlAbsoluta(rel));
      const noDisco = serverSet.has(item.id);
      if (noNavegador) emCache += 1;
      if (noDisco || noNavegador) noServidor += 1;
    }
    resultado[cid] = { emCache, noServidor, total: lista.length };
    totalGeral += lista.length;
    emCacheGeral += emCache;
    noServidorGeral += noServidor;
  }

  return {
    porCoach: resultado,
    total: totalGeral,
    emCache: emCacheGeral,
    noServidor: noServidorGeral,
  };
}

export function listarVozesDisponiveis() {
  return [];
}

export function diagnosticoVozes(lang = 'pt') {
  const idioma = lang === 'en' ? 'en' : 'pt';
  const porCoach = Object.keys(VOZ_COACH).map((cid) => {
    const info = VOZ_COACH[cid];
    const meta = METADADOS_VOZES[cid] || {};
    return {
      coachId: cid,
      generoEsperado: info.genero,
      engine: idioma === 'en' ? meta.engineEn || 'Kokoro-82M v1.0 (Apache 2.0)' : meta.enginePt || 'Piper VITS pt_BR',
      perfil: idioma === 'en' ? meta.descEn || '' : meta.descPt || '',
      blend: idioma === 'en' ? meta.enBlend || '' : meta.ptModelo || '',
      speed: idioma === 'en' ? meta.enSpeed || 1 : meta.ptLengthScale || 1,
    };
  });
  return {
    modo: 'piper_ptbr_kokoro_en_foss',
    porCoach,
  };
}

function tocarBlob(blob, coachId, el, fonte = 'kokoro') {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioAtual = audio;
      urlBlobAtual = url;
      audio.preload = 'auto';
      audio.volume = 0.96;

      let resolvido = false;
      const finalizar = (ok) => {
        if (resolvido) return;
        resolvido = true;
        if (audioAtual === audio) audioAtual = null;
        if (urlBlobAtual === url) {
          URL.revokeObjectURL(url);
          urlBlobAtual = null;
        }
        definirDuckingVoz(false);
        marcarFalante(el, false, false);
        notificarEstado({ falando: false, carregando: false });
        resolve(ok);
      };

      audio.onplay = () => {
        definirDuckingVoz(true);
        marcarFalante(el, true, false);
        notificarEstado({ falando: true, carregando: false, coachId, fonte });
      };
      audio.onended = () => finalizar(true);
      audio.onerror = () => finalizar(false);

      const prom = audio.play();
      if (prom && typeof prom.catch === 'function') {
        prom.catch(() => finalizar(false));
      }
    } catch {
      resolve(false);
    }
  });
}

async function obterBlobComCache(coachId, idioma, frase, { signal = null } = {}) {
  const relPath = relPathDeFala(coachId, idioma, frase);
  const absPath = urlAbsoluta(relPath);
  const cache = await abrirCache();

  if (cache) {
    try {
      const hit = await cache.match(absPath);
      if (hit && hit.ok) {
        return { blob: await hit.blob(), fonte: 'cache' };
      }
    } catch {
      /* ignora */
    }
  }

  let resp = null;
  try {
    resp = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coachId, lang: idioma, text: frase }),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  let fonte = 'kokoro';
  let blob = null;
  if (resp && resp.ok) {
    blob = await resp.blob();
    if (resp.headers.get('X-TTS-Cache') === 'disk') fonte = 'disco';
  } else {
    const estatico = await fetch(absPath, { signal });
    const ct = estatico.headers.get('Content-Type') || '';
    if (!estatico.ok || (!ct.startsWith('audio/') && !ct.includes('octet-stream'))) {
      throw new Error(`HTTP ${resp?.status || estatico.status}`);
    }
    blob = await estatico.blob();
    fonte = 'bundle';
  }

  if (cache && blob.size > 0) {
    try {
      await cache.put(
        absPath,
        new Response(blob, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg' },
        }),
      );
    } catch {
      /* cota cheia ou indisponível */
    }
  }
  return { blob, fonte };
}

// Reproduz a fala do coach: usa Cache Storage instantâneo se já salvo; caso contrário,
// gera via serviço FOSS Kokoro-82M (/api/tts) com todas as configurações do coach e salva em cache.
export async function falarCoach(coachId, text, { lang = null, el = null, forcar = false, semStinger = false } = {}) {
  const frase = String(text || '').trim();
  if (!frase) return false;
  if (!forcar && !vozAtiva()) return false;

  const idioma = lang || idiomaDe(obter());
  const cid = typeof coachId === 'string' ? coachId : coachId?.id || 'leo';

  pararFala();
  if (!semStinger) stingerCoach(cid);

  const controller = new AbortController();
  abortFalaAtual = controller;
  marcarFalante(el, false, true);
  notificarEstado({ falando: false, carregando: true, coachId: cid });

  try {
    const { blob, fonte } = await obterBlobComCache(cid, idioma, frase, { signal: controller.signal });
    if (abortFalaAtual !== controller) return false;
    abortFalaAtual = null;
    return await tocarBlob(blob, cid, el, fonte);
  } catch (err) {
    if (err?.name === 'AbortError') return false;
    if (abortFalaAtual === controller) {
      abortFalaAtual = null;
      marcarFalante(el, false, false);
      notificarEstado({ falando: false, carregando: false });
    }
    return false;
  }
}

// ---------- Geração & Cache por coach (ou todos) ----------
export function estaBaixandoVozes() {
  return emDownload;
}

export function coachEmDownload() {
  return alvoDownload;
}

export function cancelarDownloadVozes() {
  cancelarDownload = true;
  if (abortDownload) {
    try {
      abortDownload.abort();
    } catch {
      /* ignora */
    }
  }
}

export async function baixarFalasOffline({ coachId = null, lang = null, aoProgresso = null } = {}) {
  if (emDownload) return { ok: false, motivo: 'em_andamento' };
  const idioma = lang || idiomaDe(obter());
  const lista = listarTodasFalas({ coachId, lang: idioma });
  const browserSet = await chavesBrowserCache();
  const faltando = lista.filter((item) => !browserSet.has(urlAbsoluta(relPathDeFala(item.coachId, idioma, item.text))));

  let prontos = lista.length - faltando.length;
  aoProgresso?.({ prontos, total: lista.length, baixando: faltando.length > 0, coachId });
  if (!faltando.length) return { ok: true, prontos, total: lista.length, coachId };

  emDownload = true;
  alvoDownload = coachId || 'all';
  cancelarDownload = false;
  abortDownload = new AbortController();
  let falhas = 0;

  try {
    for (const item of faltando) {
      if (cancelarDownload) break;
      try {
        await obterBlobComCache(item.coachId, idioma, item.text, { signal: abortDownload.signal });
        prontos += 1;
      } catch (err) {
        if (err?.name === 'AbortError' || cancelarDownload) break;
        falhas += 1;
      }
      aoProgresso?.({ prontos, total: lista.length, baixando: !cancelarDownload, coachId, atual: item.coachId });
    }
  } finally {
    const foiCancelado = cancelarDownload;
    emDownload = false;
    alvoDownload = null;
    cancelarDownload = false;
    abortDownload = null;
    aoProgresso?.({ prontos, total: lista.length, baixando: false, coachId, cancelado: foiCancelado, falhas });
  }

  return {
    ok: falhas === 0 && prontos >= lista.length,
    prontos,
    total: lista.length,
    falhas,
    coachId,
  };
}

// Não sintetiza nada silenciosamente na abertura do app para poupar CPU/rede.
export function iniciarAquecimentoVoz() {
  /* cache sob demanda ao ouvir falas ou via botão no Estúdio de Vozes */
}
