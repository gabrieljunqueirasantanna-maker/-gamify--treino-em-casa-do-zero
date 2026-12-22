// Sistema tátil global estilo Material 4 Expressive:
// física de mola (squash & stretch), ripple radial no ponto exato do toque,
// micro-faíscas de dopamina, vibração sutil e som automático em cada botão.

import { bipe, liberarSom, vibrar } from './som.js';

const SELETOR_INTERATIVO = [
  'button',
  'a.btn',
  'a.tq-btn',
  'a.aba',
  'a.tq-hud-item',
  'a.tq-atalho',
  'a.tq-link',
  'label.btn',
  'summary',
  '.dia-chip',
  '.tq-chip-btn',
  '.tq-tab',
  '.tq-swatch',
  '.tq-peca-card',
  '.tq-coach-card',
  '.tq-opcao-card',
  '.tq-no',
  '.tq-seg-btn',
  '.bv-modo-card',
  '.bv-idioma-btn',
].join(',');

let inicializado = false;

function alvoInterativo(el) {
  if (!el || !(el instanceof Element)) return null;
  const alvo = el.closest(SELETOR_INTERATIVO);
  if (!alvo) return null;
  if (alvo.matches(':disabled, [aria-disabled="true"]')) return null;
  return alvo;
}

function classificarSom(el) {
  const explicito = el.dataset?.som;
  if (explicito) return explicito;

  if (el.classList.contains('tq-no')) return 'no';
  if (el.classList.contains('aba') || el.classList.contains('tq-hud-item')) return 'nav';
  if (el.classList.contains('tq-btn-azul') && el.closest('.tq-agua-card, .tq-agua-destaque')) return 'nenhum'; // handler toca 'agua' ou 'comemorar'
  if (
    el.classList.contains('tq-tab') ||
    el.classList.contains('tq-chip-btn') ||
    el.classList.contains('tq-swatch') ||
    el.classList.contains('tq-seg-btn') ||
    el.classList.contains('dia-chip') ||
    el.classList.contains('bv-idioma-btn') ||
    el.closest('.segmentado')
  ) {
    return 'tapSuave';
  }
  if (
    el.classList.contains('btn-primario') ||
    el.classList.contains('tq-btn-verde') ||
    el.classList.contains('tq-btn-ouro') ||
    el.classList.contains('tq-btn-roxo') ||
    el.classList.contains('bv-modo-card')
  ) {
    return 'primario';
  }
  if (el.classList.contains('tq-btn-fantasma') || el.classList.contains('btn-fantasma')) return 'tapSuave';
  return 'toque';
}

function querFaisca(el) {
  if (el.dataset?.faisca === 'nao') return false;
  return (
    el.classList.contains('tq-btn-verde') ||
    el.classList.contains('tq-btn-ouro') ||
    el.classList.contains('tq-btn-roxo') ||
    el.classList.contains('tq-btn-azul') ||
    el.classList.contains('tq-no') ||
    el.classList.contains('btn-primario') ||
    el.classList.contains('tq-swatch') ||
    el.classList.contains('tq-coach-card')
  );
}

function criarRipple(el, ev) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const cs = getComputedStyle(el);
  if (cs.position === 'static') el.style.position = 'relative';

  // Cria uma camada interna que recorta apenas o ripple, preservando badges fora do botão (ex: .tq-no-lvl).
  let camada = el.querySelector(':scope > .m4-ripple-camada');
  if (!camada) {
    camada = document.createElement('span');
    camada.className = 'm4-ripple-camada';
    camada.setAttribute('aria-hidden', 'true');
    el.append(camada);
  }

  const x = (ev.clientX || rect.left + rect.width / 2) - rect.left;
  const y = (ev.clientY || rect.top + rect.height / 2) - rect.top;
  const maxDim = Math.max(rect.width, rect.height);
  const tamanho = Math.max(44, maxDim * 2.1);

  const onda = document.createElement('span');
  onda.className = 'm4-ripple-onda';
  onda.style.width = `${tamanho}px`;
  onda.style.height = `${tamanho}px`;
  onda.style.left = `${x - tamanho / 2}px`;
  onda.style.top = `${y - tamanho / 2}px`;
  camada.append(onda);

  onda.addEventListener('animationend', () => onda.remove(), { once: true });
  setTimeout(() => onda.remove(), 650);
}

function soltarFaiscas(el, ev) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const rect = el.getBoundingClientRect();
  const cx = ev.clientX || rect.left + rect.width / 2;
  const cy = ev.clientY || rect.top + rect.height / 2;
  const cores = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b8b', '#a855f7'];
  const camada = document.createElement('div');
  camada.className = 'm4-faiscas';
  camada.setAttribute('aria-hidden', 'true');
  camada.style.left = `${cx}px`;
  camada.style.top = `${cy}px`;

  const qtd = el.classList.contains('tq-no') ? 8 : 5;
  for (let i = 0; i < qtd; i += 1) {
    const p = document.createElement('span');
    p.className = 'm4-faisca';
    const ang = (Math.PI * 2 * i) / qtd + (Math.random() - 0.5) * 0.45;
    const dist = 20 + Math.random() * 24;
    p.style.background = cores[i % cores.length];
    p.style.setProperty('--fx', `${Math.cos(ang) * dist}px`);
    p.style.setProperty('--fy', `${Math.sin(ang) * dist}px`);
    camada.append(p);
  }
  document.body.append(camada);
  setTimeout(() => camada.remove(), 520);
}

function soltarPress(el) {
  if (!el) return;
  el.classList.remove('m4-pressionado');
  el.classList.remove('m4-mola');
  // Reinicia animação de mola expressiva ao soltar.
  void el.offsetWidth;
  el.classList.add('m4-mola');
  setTimeout(() => el.classList.remove('m4-mola'), 340);
}

export function iniciarTatil() {
  if (inicializado || typeof document === 'undefined') return;
  inicializado = true;

  let ativo = null;

  document.addEventListener(
    'pointerdown',
    (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      const el = alvoInterativo(ev.target);
      if (!el) return;
      liberarSom();
      ativo = el;
      el.classList.add('m4-pressionado');
      criarRipple(el, ev);

      const tipoSom = classificarSom(el);
      if (tipoSom !== 'nenhum') {
        const idx = el.dataset?.noIdx ? Number(el.dataset.noIdx) : 0;
        bipe(tipoSom, { indice: idx });
      }
      vibrar(tipoSom === 'primario' || tipoSom === 'no' ? [12] : [6]);

      if (querFaisca(el)) soltarFaiscas(el, ev);
    },
    { passive: true },
  );

  const limparAtivo = () => {
    if (ativo) {
      soltarPress(ativo);
      ativo = null;
    }
  };

  document.addEventListener('pointerup', limparAtivo, { passive: true });
  document.addEventListener('pointercancel', limparAtivo, { passive: true });
  window.addEventListener('blur', limparAtivo);

  // Também responde a checkboxes/alternadores com som ascendente/descendente delicioso!
  document.addEventListener('change', (ev) => {
    const inp = ev.target;
    if (inp instanceof HTMLInputElement && inp.type === 'checkbox') {
      liberarSom();
      bipe(inp.checked ? 'toggleOn' : 'toggleOff');
      vibrar(inp.checked ? [10, 14, 10] : [6]);
    }
  });
}
