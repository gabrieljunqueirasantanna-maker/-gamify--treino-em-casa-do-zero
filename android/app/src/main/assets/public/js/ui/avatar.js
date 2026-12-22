// Renderizador modular de avatar em SVG cartoon + retrato seguro dos coaches.

import { AVATAR_OPCOES, avatarPadrao, coachPorId } from '../data/aventura.js';
import { h, s } from './dom.js';
import { icone } from './icones.js';
import { falarCoach } from './voz.js';

const achar = (lista, id) => lista.find((x) => x.id === id) || lista[0];

function camadaAura(aura) {
  const g = s('g', { class: 'av-aura' });
  if (aura === 'aura_cristais') {
    g.append(
      s('path', { d: 'M18 32l4-8 4 8-4 8z', fill: '#38bdf8', stroke: '#0b4a6e', 'stroke-width': 2 }),
      s('path', { d: 'M98 28l3.5-7 3.5 7-3.5 7z', fill: '#a855f7', stroke: '#4c1d95', 'stroke-width': 2 }),
      s('path', { d: 'M102 82l3-6 3 6-3 6z', fill: '#38bdf8', stroke: '#0b4a6e', 'stroke-width': 1.8 }),
      s('circle', { cx: 22, cy: 78, r: 4, fill: '#fde047' }),
    );
  } else if (aura === 'aura_confete') {
    const pedacos = [
      [18, 28, '#ff4b8b', -25],
      [26, 52, '#ffc800', 30],
      [16, 78, '#58cc02', -15],
      [98, 24, '#1cb0f6', 25],
      [104, 56, '#ff9600', -35],
      [96, 86, '#a855f7', 20],
    ];
    for (const [x, y, cor, rot] of pedacos) {
      g.append(s('rect', { x: x - 4, y: y - 2, width: 8, height: 4.5, rx: 2, fill: cor, transform: `rotate(${rot} ${x} ${y})` }));
    }
  } else if (aura === 'aura_arcoiris') {
    g.append(
      s('circle', { cx: 60, cy: 60, r: 53, fill: 'none', stroke: '#ff4b8b', 'stroke-width': 3.5, opacity: 0.7 }),
      s('circle', { cx: 60, cy: 60, r: 49.5, fill: 'none', stroke: '#ffc800', 'stroke-width': 3, opacity: 0.7 }),
      s('circle', { cx: 60, cy: 60, r: 46.5, fill: 'none', stroke: '#1cb0f6', 'stroke-width': 2.5, opacity: 0.7 }),
    );
  } else if (aura === 'aura_louros') {
    for (let i = 0; i < 6; i += 1) {
      const angL = -40 + i * 20;
      const radL = ((180 - angL) * Math.PI) / 180;
      g.append(s('ellipse', { cx: 60 + Math.cos(radL) * 47, cy: 62 + Math.sin(radL) * 47, rx: 7, ry: 3.5, fill: '#ffc800', stroke: '#9a6b00', 'stroke-width': 1.5, transform: `rotate(${angL - 70} ${60 + Math.cos(radL) * 47} ${62 + Math.sin(radL) * 47})` }));
      const radR = (angL * Math.PI) / 180;
      g.append(s('ellipse', { cx: 60 + Math.cos(radR) * 47, cy: 62 + Math.sin(radR) * 47, rx: 7, ry: 3.5, fill: '#ffc800', stroke: '#9a6b00', 'stroke-width': 1.5, transform: `rotate(${-angL + 70} ${60 + Math.cos(radR) * 47} ${62 + Math.sin(radR) * 47})` }));
    }
  } else if (aura === 'aura_gotinha') {
    // Mascote gotinha fofo flutuando ao lado
    g.append(
      s('path', { d: 'M98 62c0 0 11 11 11 19a11 11 0 0 1-22 0c0-8 11-19 11-19z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 2.5 }),
      s('circle', { cx: 94.5, cy: 80, r: 1.6, fill: '#0c4a6e' }),
      s('circle', { cx: 101.5, cy: 80, r: 1.6, fill: '#0c4a6e' }),
      s('path', { d: 'M95.5 84q2.5 2.5 5 0', fill: 'none', stroke: '#0c4a6e', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
      s('ellipse', { cx: 93, cy: 74, rx: 2, ry: 3.2, fill: '#bae6fd', opacity: 0.9 }),
    );
  }
  return g;
}

function camadaCabeloAtras(cabelo, cor) {
  const g = s('g');
  if (cabelo === 'longo') {
    g.append(s('path', { d: 'M28 54c0-20 14-34 32-34s32 14 32 34v34c0 5-6 8-12 6H40c-6 2-12-1-12-6z', fill: cor, stroke: '#1f232b', 'stroke-width': 3 }));
  } else if (cabelo === 'bob') {
    g.append(s('path', { d: 'M30 52c0-18 13-31 30-31s30 13 30 31v22c-3 4-9 6-15 5H45c-6 1-12-1-15-5z', fill: cor, stroke: '#1f232b', 'stroke-width': 3 }));
  } else if (cabelo === 'coques') {
    g.append(
      s('circle', { cx: 34, cy: 30, r: 12, fill: cor, stroke: '#1f232b', 'stroke-width': 3 }),
      s('circle', { cx: 86, cy: 30, r: 12, fill: cor, stroke: '#1f232b', 'stroke-width': 3 }),
    );
  } else if (cabelo === 'trancas') {
    g.append(
      s('rect', { x: 26, y: 48, width: 10, height: 42, rx: 5, fill: cor, stroke: '#1f232b', 'stroke-width': 2.6 }),
      s('rect', { x: 84, y: 48, width: 10, height: 42, rx: 5, fill: cor, stroke: '#1f232b', 'stroke-width': 2.6 }),
      s('rect', { x: 27, y: 78, width: 8, height: 4, rx: 2, fill: '#ffc800' }),
      s('rect', { x: 85, y: 78, width: 8, height: 4, rx: 2, fill: '#ff4b8b' }),
    );
  }
  return g;
}

function camadaCabeloFrente(cabelo, cor) {
  const g = s('g');
  const st = { fill: cor, stroke: '#1f232b', 'stroke-width': 3, 'stroke-linejoin': 'round' };
  if (cabelo === 'careca') return g;
  if (cabelo === 'cacheado') {
    g.append(
      s('path', { d: 'M30 50c-3-10 3-18 10-20 4-9 14-14 20-12 9-4 20 0 24 9 9 3 12 13 6 23-6-6-13-11-30-11s-24 5-30 11z', ...st }),
      s('circle', { cx: 40, cy: 30, r: 7, ...st }),
      s('circle', { cx: 58, cy: 23, r: 8, ...st }),
      s('circle', { cx: 76, cy: 29, r: 7, ...st }),
    );
  } else if (cabelo === 'ondulado') {
    g.append(s('path', { d: 'M31 54c-1-19 11-33 29-33s30 14 29 33c-6-10-16-14-27-12-9 2-17 7-31 12z', ...st }));
  } else if (cabelo === 'fade') {
    g.append(s('path', { d: 'M34 45c1-14 11-23 26-23s25 9 26 23c-7-7-15-9-26-9s-19 2-26 9z', ...st }));
  } else if (cabelo === 'espetado') {
    g.append(s('path', { d: 'M32 50l2-14 8 6 4-17 10 10 6-18 8 16 11-9 2 14 8-2-3 14c-8-7-16-10-28-10s-20 3-28 10z', ...st }));
  } else if (cabelo === 'coques') {
    g.append(s('path', { d: 'M32 52c0-17 12-27 28-27s28 10 28 27c-8-8-17-12-28-12s-20 4-28 12z', ...st }));
  } else {
    g.append(s('path', { d: 'M31 52c0-18 12-30 29-30s29 12 29 30c-7-10-18-13-29-13s-22 3-29 13z', ...st }));
  }
  return g;
}

function camadaRoupa(roupa, pele) {
  const g = s('g');
  const base = 'M22 114c2-19 16-28 38-28s36 9 38 28z';
  const cores = {
    roupa_basica: '#58cc02',
    roupa_regata: '#1cb0f6',
    roupa_moletom: '#ff9600',
    roupa_varsity: '#7c3aed',
    roupa_tropical: '#0d9488',
    roupa_capa: '#ef4444',
    roupa_campeao: '#eab308',
  };
  if (roupa === 'roupa_capa') {
    g.append(s('path', { d: 'M24 96l-8 24h88l-8-24z', fill: '#991b1b', stroke: '#1f232b', 'stroke-width': 2.5 }));
  }
  if (roupa === 'roupa_pride') {
    const clipId = `pride-${Math.random().toString(36).slice(2, 8)}`;
    const defs = s('defs', null, s('clipPath', { id: clipId }, s('path', { d: base })));
    g.append(defs);
    const faixas = ['#ff3b6b', '#ff9600', '#ffc800', '#58cc02', '#1cb0f6', '#8b5cf6'];
    const grupo = s('g', { 'clip-path': `url(#${clipId})` });
    faixas.forEach((cor, i) => {
      grupo.append(s('rect', { x: 20, y: 85 + i * 5, width: 80, height: 5.5, fill: cor }));
    });
    g.append(grupo, s('path', { d: base, fill: 'none', stroke: '#1f232b', 'stroke-width': 3 }));
    // Recorte regata
    g.append(s('path', { d: 'M46 86q14 14 28 0', fill: pele.cor, stroke: '#1f232b', 'stroke-width': 2.6 }));
  } else {
    g.append(s('path', { d: base, fill: cores[roupa] || '#58cc02', stroke: '#1f232b', 'stroke-width': 3 }));
    if (roupa === 'roupa_regata' || roupa === 'roupa_campeao') {
      g.append(s('path', { d: 'M46 86q14 14 28 0', fill: pele.cor, stroke: '#1f232b', 'stroke-width': 2.6 }));
    }
    if (roupa === 'roupa_moletom') {
      g.append(
        s('line', { x1: 52, y1: 90, x2: 52, y2: 106, stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
        s('line', { x1: 68, y1: 90, x2: 68, y2: 106, stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      );
    }
    if (roupa === 'roupa_varsity') {
      g.append(
        s('path', { d: 'M42 88l18 28 18-28', fill: '#f8fafc', stroke: '#1f232b', 'stroke-width': 2.4 }),
        s('circle', { cx: 74, cy: 103, r: 4.5, fill: '#ffc800', stroke: '#1f232b', 'stroke-width': 1.5 }),
      );
    }
    if (roupa === 'roupa_tropical') {
      g.append(
        s('circle', { cx: 42, cy: 102, r: 3.5, fill: '#ffc800' }),
        s('circle', { cx: 78, cy: 100, r: 3.5, fill: '#ff4b8b' }),
        s('circle', { cx: 60, cy: 107, r: 3, fill: '#bae6fd' }),
      );
    }
    if (roupa === 'roupa_campeao') {
      g.append(s('path', { d: 'M60 97l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z', fill: '#fff', stroke: '#9a6b00', 'stroke-width': 1.5 }));
    }
    if (roupa === 'roupa_capa') {
      g.append(s('circle', { cx: 60, cy: 104, r: 7, fill: '#ffc800', stroke: '#1f232b', 'stroke-width': 2 }));
    }
  }
  return g;
}

function camadaOlhos(olhos) {
  const g = s('g');
  const ink = '#1f232b';
  if (olhos === 'piscando') {
    g.append(
      s('circle', { cx: 48, cy: 56, r: 3.8, fill: ink }),
      s('circle', { cx: 49.2, cy: 54.8, r: 1.3, fill: '#fff' }),
      s('path', { d: 'M68 56q4.5-4 9 0', fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round' }),
      s('path', { d: 'M51 69q9 8 18 0', fill: '#fff', stroke: ink, 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    );
  } else if (olhos === 'calmo') {
    g.append(
      s('path', { d: 'M43 56q5 4 10 0', fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round' }),
      s('path', { d: 'M67 56q5 4 10 0', fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round' }),
      s('path', { d: 'M53 69q7 5 14 0', fill: 'none', stroke: ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
    );
  } else if (olhos === 'estrela') {
    g.append(
      s('path', { d: 'M48 51l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z', fill: '#f59e0b', stroke: ink, 'stroke-width': 1.4 }),
      s('path', { d: 'M72 51l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z', fill: '#f59e0b', stroke: ink, 'stroke-width': 1.4 }),
      s('path', { d: 'M51 68q9 9 18 0z', fill: '#fff', stroke: ink, 'stroke-width': 2.4 }),
    );
  } else if (olhos === 'sorriso') {
    g.append(
      s('circle', { cx: 48, cy: 56, r: 3.8, fill: ink }),
      s('circle', { cx: 49.2, cy: 54.8, r: 1.3, fill: '#fff' }),
      s('circle', { cx: 72, cy: 56, r: 3.8, fill: ink }),
      s('circle', { cx: 73.2, cy: 54.8, r: 1.3, fill: '#fff' }),
      s('path', { d: 'M50 67q10 11 20 0z', fill: '#fff', stroke: ink, 'stroke-width': 2.5 }),
    );
  } else if (olhos === 'determinado') {
    g.append(
      s('line', { x1: 42, y1: 48, x2: 53, y2: 51, stroke: ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
      s('line', { x1: 78, y1: 48, x2: 67, y2: 51, stroke: ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
      s('circle', { cx: 48, cy: 56, r: 3.6, fill: ink }),
      s('circle', { cx: 72, cy: 56, r: 3.6, fill: ink }),
      s('path', { d: 'M52 70q8 4 16 0', fill: 'none', stroke: ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
    );
  } else {
    g.append(
      s('circle', { cx: 48, cy: 56, r: 3.8, fill: ink }),
      s('circle', { cx: 49.2, cy: 54.8, r: 1.3, fill: '#fff' }),
      s('circle', { cx: 72, cy: 56, r: 3.8, fill: ink }),
      s('circle', { cx: 73.2, cy: 54.8, r: 1.3, fill: '#fff' }),
      s('path', { d: 'M52 68q8 7 16 0', fill: 'none', stroke: ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }),
    );
  }
  return g;
}

function camadaDetalhe(detalhe, corCabelo) {
  const g = s('g');
  if (detalhe === 'bochecha') {
    g.append(
      s('ellipse', { cx: 41, cy: 64, rx: 5.5, ry: 3, fill: '#ff6b8b', opacity: 0.45 }),
      s('ellipse', { cx: 79, cy: 64, rx: 5.5, ry: 3, fill: '#ff6b8b', opacity: 0.45 }),
    );
  } else if (detalhe === 'sardas') {
    for (const [x, y] of [[41, 63], [44, 65], [40, 66], [79, 63], [76, 65], [80, 66]]) {
      g.append(s('circle', { cx: x, cy: y, r: 1.2, fill: '#9a5a3a', opacity: 0.65 }));
    }
  } else if (detalhe === 'barba') {
    g.append(s('path', { d: 'M36 62c0 16 10 24 24 24s24-8 24-24c-4 10-12 16-24 16s-20-6-24-16z', fill: corCabelo, stroke: '#1f232b', 'stroke-width': 2 }));
  } else if (detalhe === 'bigode') {
    g.append(s('path', { d: 'M49 66q5-5 11-1 6-4 11 1-5 3-11 0-6 3-11 0z', fill: corCabelo, stroke: '#1f232b', 'stroke-width': 1.4 }));
  } else if (detalhe === 'oculos') {
    g.append(
      s('circle', { cx: 48, cy: 56, r: 8.5, fill: 'none', stroke: '#1f232b', 'stroke-width': 2.6 }),
      s('circle', { cx: 72, cy: 56, r: 8.5, fill: 'none', stroke: '#1f232b', 'stroke-width': 2.6 }),
      s('line', { x1: 56.5, y1: 56, x2: 63.5, y2: 56, stroke: '#1f232b', 'stroke-width': 2.6 }),
    );
  }
  return g;
}

function camadaChapeu(chapeu) {
  const g = s('g');
  const ink = '#1f232b';
  if (chapeu === 'chapeu_faixa') {
    g.append(s('rect', { x: 31, y: 34, width: 58, height: 9, rx: 4.5, fill: '#ff4b8b', stroke: ink, 'stroke-width': 2.4 }));
  } else if (chapeu === 'chapeu_bone') {
    g.append(
      s('path', { d: 'M32 40c2-15 13-22 28-22s26 7 28 22z', fill: '#1cb0f6', stroke: ink, 'stroke-width': 2.8 }),
      s('path', { d: 'M30 39h64c4 0 5 5 1 6H31z', fill: '#0e7fc0', stroke: ink, 'stroke-width': 2.4 }),
    );
  } else if (chapeu === 'chapeu_bucket') {
    g.append(
      s('path', { d: 'M38 35l4-16h36l4 16z', fill: '#facc15', stroke: ink, 'stroke-width': 2.6 }),
      s('path', { d: 'M24 38c8-5 64-5 72 0l-4 7c-14-3-50-3-64 0z', fill: '#eab308', stroke: ink, 'stroke-width': 2.6 }),
    );
  } else if (chapeu === 'chapeu_sapinho') {
    g.append(
      s('path', { d: 'M30 43c2-16 14-24 30-24s28 8 30 24z', fill: '#58cc02', stroke: ink, 'stroke-width': 2.8 }),
      s('circle', { cx: 43, cy: 20, r: 8, fill: '#58cc02', stroke: ink, 'stroke-width': 2.6 }),
      s('circle', { cx: 77, cy: 20, r: 8, fill: '#58cc02', stroke: ink, 'stroke-width': 2.6 }),
      s('circle', { cx: 43, cy: 20, r: 3, fill: ink }),
      s('circle', { cx: 77, cy: 20, r: 3, fill: ink }),
    );
  } else if (chapeu === 'chapeu_flores') {
    const flores = [[38, 32, '#ff4b8b'], [49, 27, '#ffc800'], [60, 26, '#fff'], [71, 27, '#ff9600'], [82, 32, '#a855f7']];
    for (const [x, y, c] of flores) {
      g.append(
        s('circle', { cx: x, cy: y, r: 6.2, fill: c, stroke: ink, 'stroke-width': 1.8 }),
        s('circle', { cx: x, cy: y, r: 2.3, fill: '#ffc800' }),
      );
    }
  } else if (chapeu === 'chapeu_gatinho') {
    g.append(
      s('path', { d: 'M36 33l4-18 14 11z', fill: '#1f232b', stroke: ink, 'stroke-width': 2 }),
      s('path', { d: 'M40 31l2-10 7 6z', fill: '#ff8ab5' }),
      s('path', { d: 'M84 33l-4-18-14 11z', fill: '#1f232b', stroke: ink, 'stroke-width': 2 }),
      s('path', { d: 'M80 31l-2-10-7 6z', fill: '#ff8ab5' }),
    );
  } else if (chapeu === 'chapeu_coroa') {
    g.append(
      s('path', { d: 'M40 31l-3-16 14 8 9-14 9 14 14-8-3 16z', fill: '#ffc800', stroke: '#9a6b00', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }),
      s('circle', { cx: 60, cy: 25, r: 2.8, fill: '#ff4b8b' }),
    );
  }
  return g;
}

function camadaAcessorio(acessorio) {
  const g = s('g');
  const ink = '#1f232b';
  if (acessorio === 'acessorio_argolas') {
    g.append(
      s('circle', { cx: 31, cy: 65, r: 4, fill: 'none', stroke: '#ffc800', 'stroke-width': 2.5 }),
      s('circle', { cx: 89, cy: 65, r: 4, fill: 'none', stroke: '#ffc800', 'stroke-width': 2.5 }),
    );
  } else if (acessorio === 'acessorio_sol') {
    g.append(
      s('rect', { x: 38, y: 50, width: 19, height: 12, rx: 4, fill: '#1f232b', stroke: ink, 'stroke-width': 2 }),
      s('rect', { x: 63, y: 50, width: 19, height: 12, rx: 4, fill: '#1f232b', stroke: ink, 'stroke-width': 2 }),
      s('line', { x1: 57, y1: 55, x2: 63, y2: 55, stroke: ink, 'stroke-width': 2.5 }),
      s('line', { x1: 42, y1: 53, x2: 47, y2: 53, stroke: '#fff', 'stroke-width': 1.5, opacity: 0.55 }),
    );
  } else if (acessorio === 'acessorio_estrela') {
    g.append(
      s('path', { d: 'M48 45l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', fill: '#ff4b8b', stroke: ink, 'stroke-width': 2 }),
      s('path', { d: 'M72 45l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', fill: '#ff4b8b', stroke: ink, 'stroke-width': 2 }),
      s('line', { x1: 55, y1: 55, x2: 65, y2: 55, stroke: ink, 'stroke-width': 2.4 }),
    );
  } else if (acessorio === 'acessorio_fone') {
    g.append(
      s('path', { d: 'M30 56c0-20 13-33 30-33s30 13 30 33', fill: 'none', stroke: '#a855f7', 'stroke-width': 5, 'stroke-linecap': 'round' }),
      s('rect', { x: 23, y: 49, width: 10, height: 19, rx: 5, fill: '#ec4899', stroke: ink, 'stroke-width': 2.2 }),
      s('rect', { x: 87, y: 49, width: 10, height: 19, rx: 5, fill: '#ec4899', stroke: ink, 'stroke-width': 2.2 }),
    );
  } else if (acessorio === 'acessorio_pride_pin') {
    g.append(
      s('circle', { cx: 43, cy: 99, r: 5.5, fill: '#fff', stroke: ink, 'stroke-width': 1.6 }),
      s('path', { d: 'M39 98h8', stroke: '#ff4b8b', 'stroke-width': 2 }),
      s('path', { d: 'M39 100h8', stroke: '#ffc800', 'stroke-width': 2 }),
      s('path', { d: 'M39 102h8', stroke: '#1cb0f6', 'stroke-width': 2 }),
    );
  } else if (acessorio === 'acessorio_apito') {
    g.append(
      s('path', { d: 'M48 86l12 15 12-15', fill: 'none', stroke: '#1f232b', 'stroke-width': 2 }),
      s('rect', { x: 55, y: 98, width: 12, height: 8, rx: 4, fill: '#cbd5e1', stroke: ink, 'stroke-width': 1.8 }),
    );
  }
  return g;
}

export function renderAvatar(cfgBruto = {}, { tamanho = 96, classe = '', animar = false } = {}) {
  const cfg = { ...avatarPadrao(), ...cfgBruto };
  const pele = achar(AVATAR_OPCOES.peles, cfg.pele);
  const corCab = achar(AVATAR_OPCOES.coresCabelo, cfg.corCabelo).cor;
  const fundo = achar(AVATAR_OPCOES.fundos, cfg.fundo).cor;

  const svg = s(
    'svg',
    {
      class: `av-svg ${animar ? 'av-bounce' : ''} ${classe}`.trim(),
      width: tamanho,
      height: tamanho,
      viewBox: '0 0 120 120',
      role: 'img',
      'aria-label': 'Seu avatar',
    },
    s('circle', { cx: 60, cy: 60, r: 56, fill: fundo }),
    camadaAura(cfg.aura),
    camadaCabeloAtras(cfg.cabelo, corCab),
    camadaRoupa(cfg.roupa, pele),
    // Pescoço
    s('rect', { x: 51, y: 74, width: 18, height: 16, rx: 7, fill: pele.sombra, stroke: '#1f232b', 'stroke-width': 2.6 }),
    // Orelhas
    s('circle', { cx: 32, cy: 58, r: 7, fill: pele.cor, stroke: '#1f232b', 'stroke-width': 2.6 }),
    s('circle', { cx: 88, cy: 58, r: 7, fill: pele.cor, stroke: '#1f232b', 'stroke-width': 2.6 }),
    // Cabeça
    s('rect', { x: 34, y: 29, width: 52, height: 52, rx: 25, fill: pele.cor, stroke: '#1f232b', 'stroke-width': 3 }),
    camadaDetalhe(cfg.detalhe, corCab),
    camadaOlhos(cfg.olhos),
    camadaCabeloFrente(cfg.cabelo, corCab),
    camadaChapeu(cfg.chapeu),
    camadaAcessorio(cfg.acessorio),
  );
  return svg;
}

// Retrato gerado por IA de um dos 6 coaches com fallback resiliente.
export function avatarCoach(coachId, { tamanho = 64, classe = '', alt = null } = {}) {
  const coach = typeof coachId === 'string' ? coachPorId(coachId) : coachId;
  const wrap = h('span', {
    class: `coach-avatar ${classe}`.trim(),
    style: `--coach-bg:${coach.fundo};--coach-cor:${coach.cor};width:${tamanho}px;height:${tamanho}px`,
  });
  const inicial = h('span', { class: 'coach-inicial', 'aria-hidden': 'true' }, coach.nome[0]);
  const img = h('img', {
    src: coach.imagem,
    alt: alt ?? coach.nome,
    width: tamanho,
    height: tamanho,
    loading: 'lazy',
    referrerPolicy: 'no-referrer',
  });
  img.addEventListener('error', () => {
    img.remove();
    wrap.classList.add('sem-imagem');
  });
  wrap.append(inicial, img);
  return wrap;
}

export function botaoOuvirCoach({ coachId, texto, lang = 'pt', alvoEl = null, rotulo = null, classe = '' } = {}) {
  const btn = h(
    'button',
    {
      type: 'button',
      class: `tq-fala-acao ${classe}`.trim(),
      'aria-label': rotulo || (lang === 'en' ? 'Play coach voice' : 'Ouvir fala do coach'),
      dataset: { som: 'tapSuave' },
      onClick: (ev) => {
        ev.stopPropagation();
        falarCoach(coachId, texto, { lang, el: alvoEl || btn, forcar: true });
      },
    },
    h('span', { class: 'tq-ico-voz', 'aria-hidden': 'true' }, icone('som', { tamanho: 15 })),
    h('span', { class: 'tq-ondas', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
    rotulo ? h('span', null, rotulo) : null,
  );
  return btn;
}
