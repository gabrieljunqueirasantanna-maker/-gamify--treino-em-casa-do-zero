// Motor de áudio Web Audio estilo arcade/Duolingo: cliques táteis, combo pentatônico,
// fanfarras que estimulam dopamina, vibração e tela ligada durante o treino.

import { obter } from '../core/armazem.js';

let audio = null;
let ruidoBuf = null;
let ultimoToqueEm = 0;
let comboContagem = 0;
let ultimoComboEm = 0;
let patoAtivo = false; // reduz levemente SFX enquanto o coach fala

const ESCALA_COMBO = [0, 2, 4, 7, 9, 12]; // semitons pentatônicos alegres

function semitom(freq, n) {
  return freq * Math.pow(2, n / 12);
}

// Navegadores só liberam som depois de um toque do usuário.
export function liberarSom() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    audio = new Ctx();
    // Cria um micro-buffer de ruído branco para transientes táteis (click/pop).
    const len = Math.floor(audio.sampleRate * 0.04);
    ruidoBuf = audio.createBuffer(1, len, audio.sampleRate);
    const data = ruidoBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
  }
  return audio;
}

export function definirDuckingVoz(ativo) {
  patoAtivo = Boolean(ativo);
}

function escalaVol(base) {
  return patoAtivo ? base * 0.45 : base;
}

function nota(freq, inicio, duracao, { volume = 0.16, tipo = 'sine', slidePara = null, ataque = 0.008 } = {}) {
  const t0 = audio.currentTime + inicio;
  const osc = audio.createOscillator();
  const ganho = audio.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t0);
  if (slidePara != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slidePara), t0 + duracao);
  }
  const v = Math.max(0.0005, escalaVol(volume));
  ganho.gain.setValueAtTime(0.0001, t0);
  ganho.gain.exponentialRampToValueAtTime(v, t0 + ataque);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
  osc.connect(ganho).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + duracao + 0.04);
}

function estalo(inicio = 0, { freq = 1800, q = 1.4, volume = 0.09, duracao = 0.025 } = {}) {
  if (!ruidoBuf) return;
  const t0 = audio.currentTime + inicio;
  const src = audio.createBufferSource();
  src.buffer = ruidoBuf;
  const filtro = audio.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(freq, t0);
  filtro.Q.value = q;
  const ganho = audio.createGain();
  const v = Math.max(0.0005, escalaVol(volume));
  ganho.gain.setValueAtTime(v, t0);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
  src.connect(filtro).connect(ganho).connect(audio.destination);
  src.start(t0);
  src.stop(t0 + duracao + 0.02);
}

function somPermitido(ehBotao = false) {
  const cfg = obter()?.config;
  if (cfg && !cfg.som) return false;
  if (ehBotao && cfg && cfg.sfxBotoes === false) return false;
  return true;
}

function proximoCombo() {
  const agora = performance.now();
  if (agora - ultimoComboEm < 2800) comboContagem = Math.min(ESCALA_COMBO.length - 1, comboContagem + 1);
  else comboContagem = 0;
  ultimoComboEm = agora;
  return ESCALA_COMBO[comboContagem];
}

export function resetarComboSom() {
  comboContagem = 0;
}

export function bipe(tipo = 'curto', opcoes = {}) {
  const ehBotao = ['toque', 'tapSuave', 'primario', 'toggleOn', 'toggleOff', 'nav', 'modal', 'fechar', 'no'].includes(tipo);
  if (!somPermitido(ehBotao)) return;
  if (!audio) liberarSom();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume().catch(() => {});

  const agoraMs = performance.now();
  if (ehBotao && agoraMs - ultimoToqueEm < 32) return;
  if (ehBotao) ultimoToqueEm = agoraMs;

  // Variação orgânica mínima para cliques não soarem robóticos.
  const jitter = 0.97 + Math.random() * 0.06;

  try {
    switch (tipo) {
      case 'toque': {
        // Pop tátil macio estilo Material Expressive
        nota(460 * jitter, 0, 0.055, { volume: 0.11, tipo: 'triangle', slidePara: 620 * jitter, ataque: 0.004 });
        estalo(0, { freq: 2400, volume: 0.045, duracao: 0.018 });
        break;
      }
      case 'tapSuave': {
        // Tick sutil de madeira/vidro para abas, chips e swatches
        nota(720 * jitter, 0, 0.038, { volume: 0.075, tipo: 'sine', slidePara: 940 * jitter, ataque: 0.003 });
        estalo(0, { freq: 3200, q: 2.2, volume: 0.03, duracao: 0.014 });
        break;
      }
      case 'primario': {
        // Pop ascendente energético para CTAs principais
        const off = proximoCombo();
        const base = semitom(480, Math.min(off, 4));
        nota(base, 0, 0.075, { volume: 0.12, tipo: 'triangle', slidePara: base * 1.32, ataque: 0.005 });
        nota(base * 1.5, 0.035, 0.095, { volume: 0.11, tipo: 'sine', ataque: 0.006 });
        estalo(0, { freq: 2100, volume: 0.05, duracao: 0.02 });
        break;
      }
      case 'nav': {
        // Pip melódico macio de marimba para navegação
        nota(587 * jitter, 0, 0.06, { volume: 0.09, tipo: 'triangle', slidePara: 660 * jitter, ataque: 0.004 });
        break;
      }
      case 'toggleOn': {
        nota(523, 0, 0.06, { volume: 0.1, tipo: 'triangle', slidePara: 784, ataque: 0.004 });
        nota(1046, 0.04, 0.09, { volume: 0.08, tipo: 'sine', ataque: 0.005 });
        break;
      }
      case 'toggleOff': {
        nota(660, 0, 0.065, { volume: 0.09, tipo: 'triangle', slidePara: 420, ataque: 0.004 });
        break;
      }
      case 'modal': {
        nota(360, 0, 0.11, { volume: 0.08, tipo: 'sine', slidePara: 620, ataque: 0.01 });
        estalo(0, { freq: 1400, volume: 0.03, duracao: 0.025 });
        break;
      }
      case 'fechar': {
        nota(560, 0, 0.08, { volume: 0.07, tipo: 'sine', slidePara: 320, ataque: 0.006 });
        break;
      }
      case 'no': {
        // Bolha quicante na trilha sinuosa com tom subindo pelo índice
        const passo = Number(opcoes.indice || 0) % 7;
        const f = semitom(440, ESCALA_COMBO[passo % ESCALA_COMBO.length]);
        nota(f, 0, 0.085, { volume: 0.13, tipo: 'triangle', slidePara: f * 1.4, ataque: 0.005 });
        nota(f * 2, 0.05, 0.12, { volume: 0.08, tipo: 'sine', ataque: 0.006 });
        break;
      }
      case 'check': {
        // Duplo ping brilhante de dopamina (com combo crescente!)
        const off = proximoCombo();
        const f1 = semitom(659.25, off);
        nota(f1, 0, 0.08, { volume: 0.13, tipo: 'triangle', ataque: 0.004 });
        nota(f1 * 1.25, 0.055, 0.16, { volume: 0.14, tipo: 'sine', ataque: 0.006 });
        break;
      }
      case 'serie': {
        // Tríade brilhante ao concluir uma série
        const off = proximoCombo();
        const f = semitom(523.25, Math.min(off, 7));
        nota(f, 0, 0.09, { volume: 0.14, tipo: 'triangle' });
        nota(f * 1.25, 0.06, 0.1, { volume: 0.14, tipo: 'triangle' });
        nota(f * 1.5, 0.12, 0.2, { volume: 0.15, tipo: 'sine' });
        estalo(0.11, { freq: 3800, volume: 0.04, duracao: 0.025 });
        break;
      }
      case 'agua': {
        // Plop borbulhante suculento + gotinha aguda
        const off = proximoCombo();
        const f = semitom(340, Math.min(off, 7));
        nota(f, 0, 0.085, { volume: 0.15, tipo: 'sine', slidePara: f * 2.2, ataque: 0.004 });
        nota(f * 1.9, 0.065, 0.12, { volume: 0.12, tipo: 'sine', slidePara: f * 2.8, ataque: 0.005 });
        break;
      }
      case 'gema': {
        // Arpejo cristalino reluzente
        const freqs = [987.77, 1318.51, 1567.98, 2093];
        freqs.forEach((f, i) => {
          nota(f, i * 0.045, 0.24 - i * 0.02, { volume: 0.11, tipo: 'sine', ataque: 0.005 });
          nota(f * 2, i * 0.045 + 0.01, 0.11, { volume: 0.04, tipo: 'triangle', ataque: 0.004 });
        });
        break;
      }
      case 'compra': {
        // Ka-ching satisfatório de loja!
        nota(1046.5, 0, 0.09, { volume: 0.14, tipo: 'triangle' });
        nota(1318.51, 0.06, 0.11, { volume: 0.14, tipo: 'triangle' });
        nota(1567.98, 0.12, 0.28, { volume: 0.15, tipo: 'sine' });
        nota(2093, 0.18, 0.34, { volume: 0.11, tipo: 'sine' });
        estalo(0.11, { freq: 4200, q: 2, volume: 0.055, duracao: 0.03 });
        break;
      }
      case 'bau': {
        // Fanfarra mágica de baú do tesouro
        const notas = [392, 523.25, 659.25, 783.99, 1046.5, 1318.51];
        notas.forEach((f, i) => {
          nota(f, i * 0.065, 0.26, { volume: i === notas.length - 1 ? 0.16 : 0.13, tipo: i < 3 ? 'triangle' : 'sine' });
        });
        nota(1567.98, 0.42, 0.42, { volume: 0.12, tipo: 'sine' });
        break;
      }
      case 'subirNivel': {
        // Cascata heroica de subida de nível
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          nota(f, i * 0.06, i >= 5 ? 0.38 : 0.16, { volume: 0.14, tipo: i % 2 === 0 ? 'triangle' : 'sine' });
        });
        break;
      }
      case 'comemorar': {
        // Grande fanfarra alegre de vitória (major 9)
        const acorde = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
        acorde.forEach((f, i) => {
          nota(f, i * 0.075, i === acorde.length - 1 ? 0.5 : 0.18, { volume: 0.14, tipo: i < 2 ? 'triangle' : 'sine' });
        });
        break;
      }
      case 'erro': {
        // Bonk gentil e divertido (nada irritante)
        nota(260, 0, 0.09, { volume: 0.12, tipo: 'triangle', slidePara: 185 });
        nota(200, 0.09, 0.12, { volume: 0.11, tipo: 'triangle', slidePara: 145 });
        break;
      }
      case 'fim': {
        nota(659.25, 0, 0.16, { volume: 0.16, tipo: 'triangle' });
        nota(880, 0.16, 0.16, { volume: 0.16, tipo: 'triangle' });
        nota(1046.5, 0.32, 0.38, { volume: 0.18, tipo: 'sine' });
        break;
      }
      case 'aviso': {
        nota(523.25, 0, 0.11, { volume: 0.11, tipo: 'triangle', slidePara: 587 });
        nota(659.25, 0.11, 0.14, { volume: 0.1, tipo: 'sine' });
        break;
      }
      default: {
        nota(740, 0, 0.14, { volume: 0.14, tipo: 'triangle' });
      }
    }
  } catch {
    /* sem áudio: segue em silêncio */
  }
}

// Vinheta musical única por coach (estilo Duolingo / Animal Crossing) para cada personagem ter identidade sonora instantânea.
export function stingerCoach(coachId = 'leo') {
  if (!somPermitido(false)) return;
  if (!audio) liberarSom();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  try {
    switch (coachId) {
      case 'leo': {
        // Sparkle glam ascendente (brilhante & divertido)
        nota(587.33, 0, 0.08, { volume: 0.1, tipo: 'triangle', slidePara: 783.99, ataque: 0.005 });
        nota(880, 0.055, 0.09, { volume: 0.09, tipo: 'sine' });
        nota(1318.51, 0.105, 0.15, { volume: 0.08, tipo: 'sine' });
        break;
      }
      case 'rosa': {
        // Harpa acolhedora de quinta quente
        nota(392, 0, 0.18, { volume: 0.11, tipo: 'sine', ataque: 0.012 });
        nota(587.33, 0.07, 0.22, { volume: 0.1, tipo: 'sine', ataque: 0.012 });
        break;
      }
      case 'kaito': {
        // Tigela zen grave e serena
        nota(220, 0, 0.34, { volume: 0.13, tipo: 'sine', ataque: 0.015 });
        nota(329.63, 0.04, 0.26, { volume: 0.07, tipo: 'sine', ataque: 0.02 });
        break;
      }
      case 'maya': {
        // Tamborzinho vibrante + tríade firme
        nota(180, 0, 0.07, { volume: 0.12, tipo: 'triangle', slidePara: 110, ataque: 0.003 });
        nota(523.25, 0.045, 0.1, { volume: 0.1, tipo: 'triangle' });
        nota(659.25, 0.1, 0.14, { volume: 0.1, tipo: 'sine' });
        break;
      }
      case 'tico': {
        // Marimba fofa e aconchegante
        nota(261.63, 0, 0.09, { volume: 0.13, tipo: 'triangle', slidePara: 293.66 });
        nota(329.63, 0.075, 0.13, { volume: 0.11, tipo: 'triangle' });
        break;
      }
      case 'zuri': {
        // Arpejo synth velocista
        nota(659.25, 0, 0.055, { volume: 0.09, tipo: 'triangle' });
        nota(880, 0.045, 0.055, { volume: 0.09, tipo: 'triangle' });
        nota(1174.66, 0.09, 0.11, { volume: 0.1, tipo: 'sine' });
        break;
      }
      default:
        break;
    }
  } catch {
    /* ignora */
  }
}

export function vibrar(padrao = [12]) {
  const cfg = obter()?.config;
  if (cfg && !cfg.vibrar) return;
  try {
    navigator.vibrate?.(padrao);
  } catch {
    /* ignora */
  }
}

let trava = null;

export async function manterTelaLigada() {
  const cfg = obter()?.config;
  if (cfg && !cfg.manterTela) return;
  try {
    if ('wakeLock' in navigator && !trava) {
      trava = await navigator.wakeLock.request('screen');
      trava.addEventListener('release', () => {
        trava = null;
      });
    }
  } catch {
    trava = null;
  }
}

export function liberarTela() {
  trava?.release().catch(() => {});
  trava = null;
}
