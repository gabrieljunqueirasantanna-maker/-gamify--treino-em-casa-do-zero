// Ícones vetoriais lúdicos (cristal, chama, gelo, gota, baú) e confete leve.

import { s } from './dom.js';

export function gemaSvg(tamanho = 20, classe = '') {
  return s(
    'svg',
    { class: `tq-ico ${classe}`.trim(), width: tamanho, height: tamanho, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    s('path', { d: 'M12 2L4.5 9.5 12 22l7.5-12.5z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    s('path', { d: 'M12 2l-3.5 7.5L12 22l3.5-12.5z', fill: '#a855f7', opacity: 0.78 }),
    s('path', { d: 'M4.5 9.5h15', stroke: '#e0f2fe', 'stroke-width': 1.4, opacity: 0.8 }),
  );
}

export function chamaSvg(tamanho = 20, { apagada = false, gelo = false, classe = '' } = {}) {
  const cor = gelo ? '#38bdf8' : apagada ? '#94a3b8' : '#ff9600';
  const miolo = gelo ? '#e0f2fe' : apagada ? '#cbd5e1' : '#ffe066';
  const borda = gelo ? '#0c4a6e' : apagada ? '#475569' : '#b45309';
  return s(
    'svg',
    { class: `tq-ico ${classe}`.trim(), width: tamanho, height: tamanho, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    s('path', {
      d: 'M12.5 2.5c.4 3.5 5 5.4 5 10.7a5.5 5.5 0 0 1-11 0c0-2.6 1.5-4.3 2.5-5.7-.1 1.6.9 2.6 2 2.9-.6-2.4.5-5.3 1.5-7.9z',
      fill: cor,
      stroke: borda,
      'stroke-width': 1.7,
      'stroke-linejoin': 'round',
    }),
    s('path', { d: 'M12 12.2c1.4 1.3 2.3 2.7 2.3 4.3a2.3 2.3 0 0 1-4.6 0c0-1.6.9-3 2.3-4.3z', fill: miolo }),
  );
}

export function gotaSvg(tamanho = 20, classe = '') {
  return s(
    'svg',
    { class: `tq-ico ${classe}`.trim(), width: tamanho, height: tamanho, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    s('path', { d: 'M12 2.8s6.8 6.8 6.8 12.2a6.8 6.8 0 0 1-13.6 0C5.2 9.6 12 2.8 12 2.8z', fill: '#1cb0f6', stroke: '#0c4a6e', 'stroke-width': 1.7, 'stroke-linejoin': 'round' }),
    s('ellipse', { cx: 9.6, cy: 14, rx: 1.6, ry: 2.8, fill: '#bae6fd', opacity: 0.9 }),
  );
}

export function bauSvg(tamanho = 36, { aberto = false, travado = false } = {}) {
  const corpo = travado ? '#94a3b8' : '#b45309';
  const borda = travado ? '#475569' : '#78350f';
  const ouro = travado ? '#e2e8f0' : '#ffc800';
  return s(
    'svg',
    { class: 'tq-bau', width: tamanho, height: tamanho, viewBox: '0 0 48 48', 'aria-hidden': 'true' },
    aberto
      ? s('path', { d: 'M8 20L12 8h24l4 12z', fill: '#d97706', stroke: borda, 'stroke-width': 2.5, 'stroke-linejoin': 'round' })
      : null,
    aberto ? s('circle', { cx: 24, cy: 19, r: 7, fill: '#fde047', opacity: 0.85 }) : null,
    s('rect', { x: 7, y: 21, width: 34, height: 19, rx: 4, fill: corpo, stroke: borda, 'stroke-width': 2.5 }),
    !aberto ? s('path', { d: 'M7 22c0-6 4-10 10-10h14c6 0 10 4 10 10z', fill: travado ? '#cbd5e1' : '#d97706', stroke: borda, 'stroke-width': 2.5 }) : null,
    s('rect', { x: 7, y: 22, width: 34, height: 4, fill: ouro }),
    s('rect', { x: 20, y: 21, width: 8, height: 8, rx: 2, fill: ouro, stroke: borda, 'stroke-width': 2 }),
  );
}

export function escudoGeloSvg(tamanho = 28) {
  return s(
    'svg',
    { class: 'tq-ico', width: tamanho, height: tamanho, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    s('path', { d: 'M12 2.5l8 3v6.5c0 4.8-3.4 8.2-8 9.5-4.6-1.3-8-4.7-8-9.5V5.5z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    s('path', { d: 'M12 6.5v11M7.5 10l9 4M16.5 10l-9 4', stroke: '#e0f2fe', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
  );
}

export function confete(alvo = document.body) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const cores = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b8b', '#a855f7', '#ff9600'];
  const camada = document.createElement('div');
  camada.className = 'tq-confete-camada';
  for (let i = 0; i < 24; i += 1) {
    const p = document.createElement('span');
    p.className = 'tq-confete-peca';
    const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
    const dist = 60 + Math.random() * 110;
    p.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(0)}px`);
    p.style.setProperty('--dy', `${(Math.sin(ang) * dist - 60).toFixed(0)}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 540 - 270)}deg`);
    p.style.background = cores[i % cores.length];
    camada.append(p);
  }
  alvo.append(camada);
  setTimeout(() => camada.remove(), 950);
}
