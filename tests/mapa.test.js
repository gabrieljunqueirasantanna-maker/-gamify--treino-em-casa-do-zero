// Testes clínicos e biomecânicos do mapa gigante sequencial (8 unidades, 100 nós):
// garante que 100% dos exercícios originais estejam presentes em ordem segura,
// aprovada por critérios de fisioterapia e educação física.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoPadrao } from '../js/core/esquema.js';
import { VOZ_COACH } from '../js/data/falas.js';
import { MAPA_TRILHA, UNIDADES } from '../js/data/mapa.js';
import { TIPOS_MOVIMENTO } from '../js/data/movimentos.js';
import { TRILHAS } from '../js/data/trilhas.js';
import { concluirNoMapa, estadoNoMapa, podeAcessarNo, resumoMapa } from '../js/logic/aventura.js';

const idxDe = (id) => MAPA_TRILHA.findIndex((n) => n.id === id);

test('mapa possui 8 unidades, ~100 nós e termina com Baú Lendário', () => {
  assert.equal(UNIDADES.length, 8);
  assert.ok(MAPA_TRILHA.length >= 95, `Esperado >= 95 nós, obteve ${MAPA_TRILHA.length}`);
  assert.equal(MAPA_TRILHA[0].tipo, 'mobilidade');
  assert.equal(MAPA_TRILHA[0].mobTipo, 'marcha', 'Deve começar com aquecimento leve sem impacto');
  const ultimo = MAPA_TRILHA[MAPA_TRILHA.length - 1];
  assert.equal(ultimo.tipo, 'bau');
  assert.equal(ultimo.lendario, true);
  assert.equal(ultimo.unidade, 8);
});

test('mapa inclui TODOS os 55 níveis reais das 7 trilhas de exercício', () => {
  const idsMapa = new Set(MAPA_TRILHA.map((n) => n.id));
  let totalNiveis = 0;
  for (const tr of TRILHAS) {
    tr.niveis.forEach((_, idx) => {
      totalNiveis += 1;
      const esperado = `ex:${tr.id}:${idx + 1}`;
      assert.ok(idsMapa.has(esperado), `Falta nível real no mapa: ${esperado}`);
    });
  }
  assert.equal(totalNiveis, 55);
  assert.equal(idsMapa.size, MAPA_TRILHA.length, 'Todos os IDs do mapa devem ser únicos');
});

test('mapa inclui TODOS os 18 tipos de movimento de movimentos.js (incl. marcha e alongar)', () => {
  const tiposNoMapa = new Set();
  for (const no of MAPA_TRILHA) {
    if (no.tipo === 'mobilidade' && no.mobTipo) tiposNoMapa.add(no.mobTipo);
    if (no.tipo === 'exercicio' && no.trilhaId && no.nivelNum) {
      const tr = TRILHAS.find((t) => t.id === no.trilhaId);
      const anim = tr?.niveis?.[no.nivelNum - 1]?.anim;
      if (anim?.tipo) tiposNoMapa.add(anim.tipo);
    }
  }
  const faltando = TIPOS_MOVIMENTO.filter((t) => !tiposNoMapa.has(t));
  assert.deepEqual(faltando, [], `Tipos de movimento ausentes da trilha: ${faltando.join(', ')}`);
});

test('ordem dentro de cada trilha é estritamente crescente em dificuldade', () => {
  for (const tr of TRILHAS) {
    let anterior = -1;
    for (let nv = 1; nv <= tr.niveis.length; nv += 1) {
      const idx = idxDe(`ex:${tr.id}:${nv}`);
      assert.ok(idx > anterior, `${tr.id}:${nv} apareceu fora de ordem crescente (idx=${idx}, anterior=${anterior})`);
      anterior = idx;
    }
  }
});

test('pré-requisitos clínicos: afundo após agachamento:4, flexão chão após 5 inclinações, barra após base caseira', () => {
  // Pré-requisito explícito do app original: Afundo só após Agachamento nível 4 (cadeira sem apoio).
  assert.ok(idxDe('ex:afundo:1') > idxDe('ex:agachamento:4'), 'Afundo:1 deve vir após Agachamento:4');

  // Flexão no chão (nível 6) só após todos os 5 degraus inclinados (parede -> pia -> mesa -> sofá -> degrau).
  for (let i = 1; i <= 5; i += 1) {
    assert.ok(idxDe('ex:empurrar:6') > idxDe(`ex:empurrar:${i}`));
  }

  // Ponte unilateral (quadril:4) só após base bilateral completa (quadril:1..3).
  for (let i = 1; i <= 3; i += 1) {
    assert.ok(idxDe('ex:quadril:4') > idxDe(`ex:quadril:${i}`));
  }

  // Barra / remada invertida (puxar:4..8) só após base caseira com mochila (puxar:1..3).
  assert.ok(idxDe('ex:puxar:4') > idxDe('ex:puxar:3'));

  // Dead bug só pernas e ponte de glúteo na Unidade 1 para proteção lombar precoce.
  assert.equal(MAPA_TRILHA[idxDe('ex:estabilidade:1')].unidade, 1);
  assert.equal(MAPA_TRILHA[idxDe('ex:quadril:1')].unidade, 1);
});

test('caminhadas progridem por modalidade clínica: contínua -> intervalada -> com subidas', () => {
  const cams = MAPA_TRILHA.filter((n) => n.tipo === 'caminhada');
  const firstCont = cams.findIndex((c) => c.tipoCaminhada === 'continua');
  const firstInt = cams.findIndex((c) => c.tipoCaminhada === 'intervalada');
  const firstSub = cams.findIndex((c) => c.tipoCaminhada === 'subidas');
  assert.ok(firstCont >= 0 && firstInt > firstCont && firstSub > firstInt);
});

test('desbloqueio é estritamente sequencial e prática não duplica cristais', () => {
  const e = estadoPadrao();
  assert.equal(estadoNoMapa(e).atualIdx, 0);
  assert.equal(podeAcessarNo(e, MAPA_TRILHA[0].id), true);
  for (let i = 1; i < MAPA_TRILHA.length; i += 1) {
    assert.equal(podeAcessarNo(e, MAPA_TRILHA[i].id), false);
  }

  const cristaisIni = e.aventura.cristais;
  const pulo = concluirNoMapa(e, 'u8:bau');
  assert.equal(pulo.ok, false);
  assert.equal(pulo.motivo, 'bloqueado');
  assert.equal(e.aventura.cristais, cristaisIni);

  const r0 = concluirNoMapa(e, MAPA_TRILHA[0].id);
  assert.equal(r0.ok, true);
  assert.equal(r0.pratica, false);
  assert.equal(r0.proximoNo.id, MAPA_TRILHA[1].id);
  assert.equal(podeAcessarNo(e, MAPA_TRILHA[1].id), true);
  assert.equal(podeAcessarNo(e, MAPA_TRILHA[2].id), false);

  const antes = e.aventura.cristais;
  const rp = concluirNoMapa(e, MAPA_TRILHA[0].id);
  assert.equal(rp.ok, true);
  assert.equal(rp.pratica, true);
  assert.equal(rp.cristais, 0);
  assert.equal(rp.xp, 5);
  assert.equal(e.aventura.cristais, antes);

  const res = resumoMapa(e);
  assert.equal(res.porUnidade[0].feitos, 1);
  assert.equal(res.porUnidade[1].desbloqueada, false);
});

test('VOZ_COACH define gênero explícito e pitchFallback distinto por personagem', () => {
  assert.equal(VOZ_COACH.leo.genero, 'm');
  assert.equal(VOZ_COACH.kaito.genero, 'm');
  assert.equal(VOZ_COACH.tico.genero, 'm');
  assert.equal(VOZ_COACH.rosa.genero, 'f');
  assert.equal(VOZ_COACH.maya.genero, 'f');
  assert.equal(VOZ_COACH.zuri.genero, 'nb');
  assert.equal(new Set(Object.values(VOZ_COACH).map((v) => v.pitchFallback)).size, 6);
});
