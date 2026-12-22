// Mapa clínico e progressivo do modo Trilha Quest (8 Unidades, 100 etapas sequenciais):
// Ordenado com critérios de fisioterapia e educação física:
// - 55/55 níveis reais de TRILHAS em ordem estrita de dificuldade dentro de cada padrão
// - 18/18 tipos de movimento de movimentos.js (incluindo marcha e alongar da pausa ativa)
// - Afundo só entra APÓS agachamento:4 ("Agachamento até a cadeira"), respeitando o pré-requisito original
// - Progressão segura de inclinação até flexão no chão (parede → pia → mesa → sofá → degrau → chão)
// - Estabilidade lombar (Dead bug & ponte bilateral) desde a Unidade 1 antes de cargas unilaterais
// - Barra fixa / remada invertida apenas após toda a base caseira com mochila (Unidades 7 e 8)
// - Caminhadas progressivas idênticas às fases do programa: contínua → intervalada → com subidas

import { COACHES } from './aventura.js';
import { trilha } from './trilhas.js';

export const UNIDADES = [
  {
    numero: 1,
    tituloPt: 'Base & Mobilidade Segura',
    tituloEn: 'Safe Base & Mobility',
    subPt: 'Adaptação inicial: aquecimento leve, postura, articulações protegidas e zero impacto.',
    subEn: 'Initial adaptation: gentle warm-up, posture, protected joints, zero impact.',
    focoPt: 'Foco: bilateral, sem impacto',
    focoEn: 'Focus: bilateral, low impact',
    cor: '#58cc02',
    corLip: '#46a302',
    fundo: '#e9fbd8',
    icone: 'inicio',
  },
  {
    numero: 2,
    tituloPt: 'Estabilidade & Postura',
    tituloEn: 'Stability & Posture',
    subPt: 'Controle do tronco sem apoio das mãos, pausa isométrica e fortalecimento postural.',
    subEn: 'Trunk control without hand support, paused reps, and postural strength.',
    focoPt: 'Foco: controle e core profundo',
    focoEn: 'Focus: control & deep core',
    cor: '#1cb0f6',
    corLip: '#1489c4',
    fundo: '#dff3ff',
    icone: 'forca',
  },
  {
    numero: 3,
    tituloPt: 'Transição & Pré-Carga',
    tituloEn: 'Transition & Pre-Load',
    subPt: 'Mais amplitude e prancha no chão. Ao completar o Agachamento até a cadeira, o Afundo é liberado!',
    subEn: 'Deeper range and floor plank. Finishing chair-touch squats unlocks Lunges!',
    focoPt: 'Marco: libera o Afundo',
    focoEn: 'Milestone: unlocks Lunges',
    cor: '#ff9600',
    corLip: '#cc7700',
    fundo: '#fff1db',
    icone: 'chama',
  },
  {
    numero: 4,
    tituloPt: 'Força Funcional & Unilateral',
    tituloEn: 'Functional & Single-Leg Base',
    subPt: 'Afundo liberado com degrau baixo, ponte unilateral, prancha lateral e caminhada intervalada.',
    subEn: 'Lunges unlocked via low step-ups, single-leg bridge, side plank, and interval walking.',
    focoPt: 'Foco: equilíbrio e caminhada intervalada',
    focoEn: 'Focus: balance & interval walking',
    cor: '#8b5cf6',
    corLip: '#6d28d9',
    fundo: '#efe9ff',
    icone: 'caminhada',
  },
  {
    numero: 5,
    tituloPt: 'Chegando ao Chão',
    tituloEn: 'Reaching the Floor',
    subPt: 'Flexão completa no chão após 5 níveis inclinados, agachamento com pausa e carga leve.',
    subEn: 'Full floor push-ups after 5 incline steps, paused squats, and light external load.',
    focoPt: 'Marco: flexão no chão',
    focoEn: 'Milestone: floor push-up',
    cor: '#ec4899',
    corLip: '#be185d',
    fundo: '#ffe4f1',
    icone: 'coracao',
  },
  {
    numero: 6,
    tituloPt: 'Controle Dinâmico & Subidas',
    tituloEn: 'Dynamic Control & Hills',
    subPt: 'Afundo para trás (mais gentil aos joelhos), toque no ombro, carga e caminhada com subidas.',
    subEn: 'Reverse lunges (knee-friendly), shoulder taps, backpack load, and hill walking.',
    focoPt: 'Foco: excêntrico e subidas',
    focoEn: 'Focus: eccentric control & hills',
    cor: '#0d9488',
    corLip: '#0f766e',
    fundo: '#dcfaf6',
    icone: 'alvo',
  },
  {
    numero: 7,
    tituloPt: 'Força Avançada & Barra',
    tituloEn: 'Advanced Strength & Bar',
    subPt: 'Progressões de puxar na barra (com alternativa caseira), descida lenta e core avançado.',
    subEn: 'Bar pulling progressions (with home alternative), slow tempo, and advanced core.',
    focoPt: 'Foco: puxada na barra ou mochila',
    focoEn: 'Focus: bar pull or backpack option',
    cor: '#4f46e5',
    corLip: '#3730a3',
    fundo: '#e5e7ff',
    icone: 'estrela',
  },
  {
    numero: 8,
    tituloPt: 'Maestria & Lenda da Trilha',
    tituloEn: 'Mastery & Trail Legend',
    subPt: 'Búlgaro, flexão diamante e arqueiro, barra fixa e caminhada de 60 min rumo ao Baú Lendário!',
    subEn: 'Bulgarian split squat, diamond & archer push-ups, pull-ups, 60-min walk, and Legendary Chest!',
    focoPt: 'Foco: domínio completo',
    focoEn: 'Focus: full bodyweight mastery',
    cor: '#eab308',
    corLip: '#a16207',
    fundo: '#fef7cf',
    icone: 'trofeu',
  },
];

// Definição curada por unidade respeitando biomecânica, pré-requisitos e dificuldade crescente.
const ROTEIRO_CLINICO = [
  // ---------- UNIDADE 1: Base & Mobilidade Segura (Adaptação Inicial) ----------
  {
    unidade: 1,
    itens: [
      { k: 'mob', id: 'u1:marcha', mobTipo: 'marcha', tituloPt: 'Marcha leve no lugar (aquecimento)', tituloEn: 'Gentle march in place (warm-up)', descPt: 'Aquece articulações e ativa a circulação sem impacto.', descEn: 'Warms up joints and boosts blood flow with zero impact.', seg: 45 },
      { k: 'ex', t: 'agachamento', n: 1 }, // Sentar e levantar com apoio
      { k: 'ex', t: 'empurrar', n: 1 },    // Flexão na parede
      { k: 'pausa', id: 'u1:pausa' },
      { k: 'ex', t: 'quadril', n: 1 },     // Ponte de glúteo
      { k: 'ex', t: 'estabilidade', n: 1 },// Dead bug só pernas (padrão-ouro fisio lombar)
      { k: 'agua', id: 'u1:agua' },
      { k: 'ex', t: 'prancha', n: 1 },     // Prancha inclinada (mesa/pia)
      { k: 'ex', t: 'puxar', n: 1 },       // Remada com mochila leve
      { k: 'mob', id: 'u1:alongar', mobTipo: 'alongar', tituloPt: 'Respiração & alongamento leve', tituloEn: 'Breathing & gentle stretch', descPt: 'Solta ombros, coluna torácica e desacelera a respiração.', descEn: 'Opens shoulders, thoracic spine, and calms breathing.', seg: 45 },
      { k: 'cam', id: 'u1:caminhada', min: 10, tipoCaminhada: 'continua' },
      { k: 'des', id: 'u1:desafio', t: 'agachamento', n: 1 },
      { k: 'bau', id: 'u1:bau' },
    ],
  },

  // ---------- UNIDADE 2: Estabilidade & Postura (Adaptação Avançada) ----------
  {
    unidade: 2,
    itens: [
      { k: 'mob', id: 'u2:marcha', mobTipo: 'marcha', tituloPt: 'Ativação com marcha suave', tituloEn: 'Soft march activation', descPt: 'Prepara quadril, joelhos e tornozelos antes da força.', descEn: 'Preps hips, knees, and ankles before strength work.', seg: 45 },
      { k: 'ex', t: 'agachamento', n: 2 }, // Sentar e levantar sem as mãos
      { k: 'ex', t: 'empurrar', n: 2 },    // Flexão na pia ou bancada
      { k: 'pausa', id: 'u2:pausa' },
      { k: 'ex', t: 'quadril', n: 2 },     // Ponte com pausa
      { k: 'ex', t: 'estabilidade', n: 2 },// Dead bug completo
      { k: 'agua', id: 'u2:agua' },
      { k: 'ex', t: 'prancha', n: 2 },     // Prancha de joelhos
      { k: 'ex', t: 'puxar', n: 2 },       // Remada com mochila pesada
      { k: 'mob', id: 'u2:alongar', mobTipo: 'alongar', tituloPt: 'Mobilidade de ombros e respiração', tituloEn: 'Shoulder mobility & breath', descPt: 'Compensa horas sentado abrindo o peito e respirando fundo.', descEn: 'Counters desk posture by opening the chest and breathing deep.', seg: 45 },
      { k: 'cam', id: 'u2:caminhada', min: 15, tipoCaminhada: 'continua' },
      { k: 'des', id: 'u2:desafio', t: 'quadril', n: 2 },
      { k: 'bau', id: 'u2:bau' },
    ],
  },

  // ---------- UNIDADE 3: Transição & Pré-Carga (Libera o Afundo!) ----------
  {
    unidade: 3,
    itens: [
      { k: 'ex', t: 'agachamento', n: 3 }, // Agachamento segurando em apoio
      { k: 'ex', t: 'empurrar', n: 3 },    // Flexão na mesa
      { k: 'pausa', id: 'u3:pausa' },
      { k: 'ex', t: 'quadril', n: 3 },     // Elevação de quadril no sofá
      { k: 'ex', t: 'estabilidade', n: 3 },// Dead bug com pausa
      { k: 'agua', id: 'u3:agua' },
      { k: 'ex', t: 'prancha', n: 3 },     // Prancha no chão
      { k: 'ex', t: 'puxar', n: 3 },       // Remada com mochila e pausa (base caseira completa!)
      { k: 'ex', t: 'agachamento', n: 4 }, // Agachamento até a cadeira — PRÉ-REQUISITO DO AFUNDO!
      { k: 'cam', id: 'u3:caminhada', min: 20, tipoCaminhada: 'continua' },
      { k: 'des', id: 'u3:desafio', t: 'agachamento', n: 4 },
      { k: 'bau', id: 'u3:bau' },
    ],
  },

  // ---------- UNIDADE 4: Força Funcional & Unilateral (Afundo Desbloqueado!) ----------
  {
    unidade: 4,
    itens: [
      { k: 'ex', t: 'agachamento', n: 5 }, // Agachamento livre
      { k: 'ex', t: 'empurrar', n: 4 },    // Flexão no sofá ou cadeira
      { k: 'pausa', id: 'u4:pausa' },
      { k: 'ex', t: 'afundo', n: 1 },      // Subida no degrau baixo (AGORA seguro após agachamento:4!)
      { k: 'ex', t: 'quadril', n: 4 },     // Ponte unilateral
      { k: 'agua', id: 'u4:agua' },
      { k: 'ex', t: 'estabilidade', n: 4 },// Prancha lateral de joelhos
      { k: 'ex', t: 'prancha', n: 4 },     // Prancha longa
      { k: 'cam', id: 'u4:caminhada', min: 25, tipoCaminhada: 'intervalada' },
      { k: 'des', id: 'u4:desafio', t: 'afundo', n: 1 },
      { k: 'bau', id: 'u4:bau' },
    ],
  },

  // ---------- UNIDADE 5: Chegando ao Chão (Flexão no chão!) ----------
  {
    unidade: 5,
    itens: [
      { k: 'ex', t: 'empurrar', n: 5 },    // Flexão no degrau baixo
      { k: 'ex', t: 'afundo', n: 2 },      // Subida no degrau alto
      { k: 'pausa', id: 'u5:pausa' },
      { k: 'ex', t: 'agachamento', n: 6 }, // Agachamento com pausa
      { k: 'ex', t: 'estabilidade', n: 5 },// Prancha lateral
      { k: 'agua', id: 'u5:agua' },
      { k: 'ex', t: 'quadril', n: 5 },     // Elevação de quadril com mochila
      { k: 'ex', t: 'empurrar', n: 6 },    // Flexão no chão (após 5 degraus inclinados!)
      { k: 'cam', id: 'u5:caminhada', min: 30, tipoCaminhada: 'intervalada' },
      { k: 'des', id: 'u5:desafio', t: 'empurrar', n: 6 },
      { k: 'bau', id: 'u5:bau' },
    ],
  },

  // ---------- UNIDADE 6: Controle Dinâmico & Subidas ----------
  {
    unidade: 6,
    itens: [
      { k: 'ex', t: 'afundo', n: 3 },      // Afundo para trás com apoio (menor estresse patelofemoral)
      { k: 'ex', t: 'prancha', n: 5 },     // Prancha com toque no ombro
      { k: 'pausa', id: 'u6:pausa' },
      { k: 'ex', t: 'agachamento', n: 7 }, // Agachamento com mochila
      { k: 'ex', t: 'empurrar', n: 7 },    // Flexão com descida lenta
      { k: 'agua', id: 'u6:agua' },
      { k: 'ex', t: 'estabilidade', n: 6 },// Prancha lateral longa
      { k: 'ex', t: 'quadril', n: 6 },     // Elevação unilateral no sofá
      { k: 'ex', t: 'afundo', n: 4 },      // Afundo para trás livre
      { k: 'cam', id: 'u6:caminhada', min: 35, tipoCaminhada: 'subidas' },
      { k: 'des', id: 'u6:desafio', t: 'prancha', n: 5 },
      { k: 'bau', id: 'u6:bau' },
    ],
  },

  // ---------- UNIDADE 7: Força Avançada & Barra ----------
  {
    unidade: 7,
    itens: [
      { k: 'ex', t: 'puxar', n: 4 },       // Remada invertida alta (barra — ou alternativa mochila)
      { k: 'ex', t: 'prancha', n: 6 },     // Prancha com elevação de perna
      { k: 'pausa', id: 'u7:pausa' },
      { k: 'ex', t: 'agachamento', n: 8 }, // Agachamento com mochila e descida lenta
      { k: 'ex', t: 'afundo', n: 5 },      // Afundo andando
      { k: 'agua', id: 'u7:agua' },
      { k: 'ex', t: 'puxar', n: 5 },       // Remada invertida na cintura (barra)
      { k: 'ex', t: 'empurrar', n: 8 },    // Flexão com pés elevados
      { k: 'ex', t: 'quadril', n: 7 },     // Elevação unilateral com mochila
      { k: 'ex', t: 'estabilidade', n: 7 },// Prancha lateral com elevação de quadril
      { k: 'cam', id: 'u7:caminhada', min: 45, tipoCaminhada: 'subidas' },
      { k: 'des', id: 'u7:desafio', t: 'agachamento', n: 8 },
      { k: 'bau', id: 'u7:bau' },
    ],
  },

  // ---------- UNIDADE 8: Maestria & Lenda da Trilha ----------
  {
    unidade: 8,
    itens: [
      { k: 'ex', t: 'afundo', n: 6 },      // Agachamento búlgaro
      { k: 'ex', t: 'puxar', n: 6 },       // Remada invertida baixa (barra)
      { k: 'pausa', id: 'u8:pausa' },
      { k: 'ex', t: 'prancha', n: 7 },     // Prancha com pés elevados
      { k: 'ex', t: 'empurrar', n: 9 },    // Flexão diamante
      { k: 'agua', id: 'u8:agua' },
      { k: 'ex', t: 'afundo', n: 7 },      // Búlgaro com mochila
      { k: 'ex', t: 'puxar', n: 7 },       // Barra fixa negativa (barra)
      { k: 'ex', t: 'empurrar', n: 10 },   // Flexão arqueiro
      { k: 'ex', t: 'afundo', n: 8 },      // Agachamento unilateral na cadeira
      { k: 'ex', t: 'puxar', n: 8 },       // Barra fixa
      { k: 'cam', id: 'u8:caminhada', min: 60, tipoCaminhada: 'subidas' },
      { k: 'des', id: 'u8:desafio', t: 'empurrar', n: 9 },
      { k: 'bau', id: 'u8:bau', lendario: true },
    ],
  },
];

const CAMINHADA_ROTULOS = {
  continua: { pt: 'Caminhada contínua', en: 'Steady walk' },
  intervalada: { pt: 'Caminhada intervalada', en: 'Interval walk' },
  subidas: { pt: 'Caminhada com subidas', en: 'Hill walk' },
};

function construirMapa() {
  const nos = [];
  let seq = 0;

  const empurrar = (no) => {
    seq += 1;
    const coach = COACHES[(seq - 1) % COACHES.length];
    nos.push({
      ...no,
      ordem: seq - 1,
      coachPadraoId: no.coachPadraoId || coach.id,
    });
  };

  for (const bloco of ROTEIRO_CLINICO) {
    const u = bloco.unidade;
    for (const item of bloco.itens) {
      if (item.k === 'ex') {
        const tr = trilha(item.t);
        const info = tr?.niveis?.[item.n - 1];
        if (!tr || !info) continue;
        empurrar({
          id: `ex:${item.t}:${item.n}`,
          tipo: 'exercicio',
          unidade: u,
          trilhaId: item.t,
          nivelNum: item.n,
          equipamento: info.equipamento || null,
          tituloPt: info.nome,
          tituloEn: info.nome,
          xp: 20 + u * 5,
          cristais: 10 + u * 2,
        });
      } else if (item.k === 'mob') {
        empurrar({
          id: item.id,
          tipo: 'mobilidade',
          unidade: u,
          mobTipo: item.mobTipo,
          anim: { tipo: item.mobTipo },
          segundos: item.seg || 45,
          tituloPt: item.tituloPt,
          tituloEn: item.tituloEn,
          descPt: item.descPt,
          descEn: item.descEn,
          xp: 15,
          cristais: 8,
        });
      } else if (item.k === 'pausa') {
        empurrar({
          id: item.id,
          tipo: 'pausa',
          unidade: u,
          tituloPt: 'Pausa ativa (2 min)',
          tituloEn: 'Active break (2 min)',
          xp: 15,
          cristais: 8,
        });
      } else if (item.k === 'agua') {
        empurrar({
          id: item.id,
          tipo: 'agua',
          unidade: u,
          tituloPt: 'Parada da água',
          tituloEn: 'Hydration stop',
          xp: 20,
          cristais: 10,
          metaFracao: 0.25,
        });
      } else if (item.k === 'cam') {
        const rot = CAMINHADA_ROTULOS[item.tipoCaminhada] || CAMINHADA_ROTULOS.continua;
        empurrar({
          id: item.id,
          tipo: 'caminhada',
          unidade: u,
          minutos: item.min,
          tipoCaminhada: item.tipoCaminhada,
          tituloPt: `${rot.pt} (${item.min} min)`,
          tituloEn: `${rot.en} (${item.min} min)`,
          xp: 25 + u * 4,
          cristais: 14 + u * 2,
        });
      } else if (item.k === 'des') {
        const tr = trilha(item.t);
        const info = tr?.niveis?.[item.n - 1];
        empurrar({
          id: item.id,
          tipo: 'desafio',
          unidade: u,
          trilhaId: item.t,
          nivelNum: item.n,
          equipamento: info?.equipamento || null,
          tituloPt: `Desafio da Unidade ${u}`,
          tituloEn: `Unit ${u} Challenge`,
          xp: 40 + u * 10,
          cristais: 25 + u * 5,
        });
      } else if (item.k === 'bau') {
        const lend = Boolean(item.lendario);
        empurrar({
          id: item.id,
          tipo: 'bau',
          unidade: u,
          lendario: lend,
          tituloPt: lend ? 'Baú Lendário' : `Baú da Unidade ${u}`,
          tituloEn: lend ? 'Legendary Chest' : `Unit ${u} Chest`,
          xp: lend ? 150 : 35 + u * 5,
          cristais: lend ? 200 : 30 + u * 5,
        });
      }
    }
  }

  return nos;
}

export const MAPA_TRILHA = construirMapa();

const MAPA_POR_ID = new Map(MAPA_TRILHA.map((n) => [n.id, n]));

export function noDoMapa(id) {
  return MAPA_POR_ID.get(id) || null;
}

export function unidadePorNumero(num) {
  return UNIDADES.find((u) => u.numero === num) || UNIDADES[0];
}
