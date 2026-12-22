// Testes do modo Trilha Quest: migração v1->v2, conversão única entre modos,
// água com bônus até a meta, Gelo de sequência, missões, loja e coaches.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoPadrao, migrar } from '../js/core/esquema.js';
import { COACHES, RECOMPENSAS } from '../js/data/aventura.js';
import {
  aguaDoDia,
  alternarModo,
  aplicarFreezesAutomaticos,
  comprarItem,
  equiparItem,
  escolherCoach,
  missoesDoDia,
  nivelJogador,
  registrarAgua,
  resgatarBauDiario,
  resgatarMissao,
  streakAtual,
} from '../js/logic/aventura.js';

test('migração v1 para v2 preserva dados e adiciona config.modo, idioma e aventura', () => {
  const v1 = {
    versao: 1,
    onboardingFeito: true,
    perfil: { nome: 'Gabi' },
    config: { ritmo: 'normal' },
    treinos: [{ id: 't1', data: '2026-12-20' }],
    caminhadas: [{ id: 'c1', data: '2026-12-21', minutos: 20 }],
  };
  const v2 = migrar(v1);
  assert.equal(v2.versao, 2);
  assert.equal(v2.config.modo, 'classico');
  assert.equal(v2.config.idioma, 'pt');
  assert.equal(v2.treinos.length, 1);
  assert.equal(v2.aventura.freezes, 1);
  assert.equal(v2.aventura.conversaoRetroativaFeita, false);
});

test('conversão Clássico -> Trilha Quest paga cristais uma única vez sem duplicar', () => {
  const st = estadoPadrao();
  st.treinos = [{ id: 't1', data: '2026-12-20' }, { id: 't2', data: '2026-12-22' }];
  st.caminhadas = [{ id: 'c1', data: '2026-12-21', minutos: 15 }];
  const antes = st.aventura.cristais;

  const r1 = alternarModo(st, 'aventura');
  assert.equal(r1.convertido, true);
  assert.equal(r1.cristais, 2 * RECOMPENSAS.treino.cristais + RECOMPENSAS.caminhada.cristais);
  assert.equal(st.aventura.cristais, antes + r1.cristais);

  // Voltar ao Clássico e entrar de novo não duplica cristais
  alternarModo(st, 'classico');
  const r2 = alternarModo(st, 'aventura');
  assert.equal(r2.convertido, false);
  assert.equal(st.aventura.cristais, antes + r1.cristais);
});

test('bônus de água dá XP por copo e cristais uma vez ao bater a meta', () => {
  const st = estadoPadrao();
  st.perfil.pesoInicial = 60; // meta ~2000 ml (8 copos de 250 ml)
  const hoje = '2026-12-22';
  const r1 = registrarAgua(st, 250, hoje);
  assert.equal(r1.xpGanho, 2);
  assert.equal(r1.bateuMetaAgora, false);

  const r2 = registrarAgua(st, 2000, hoje);
  assert.equal(r2.bateuMetaAgora, true);
  assert.equal(r2.cristaisGanhos, RECOMPENSAS.metaAgua.cristais);
  assert.ok(st.habitos[hoje].includes('agua'));

  // Desfazer e bater de novo não paga cristais de novo
  registrarAgua(st, -500, hoje);
  const r3 = registrarAgua(st, 500, hoje);
  assert.equal(r3.bateuMetaAgora, false);
  assert.equal(r3.cristaisGanhos, 0);
  assert.equal(aguaDoDia(st, hoje).batida, true);
});

test('Gelo de sequência salva automaticamente 1 dia perdido', () => {
  const st = estadoPadrao();
  st.aventura.freezes = 1;
  st.treinos = [{ id: 't1', data: '2026-12-20' }];
  const salvos = aplicarFreezesAutomaticos(st, '2026-12-22');
  assert.deepEqual(salvos, ['2026-12-21']);
  assert.equal(st.aventura.freezes, 0);
  const seq = streakAtual(st, '2026-12-22');
  assert.equal(seq.dias, 1);
  assert.equal(seq.protegidoHoje, true);
});

test('missões diárias e baú pagam corretamente', () => {
  const st = estadoPadrao();
  const hoje = '2026-12-22';
  st.treinos = [{ id: 't1', data: hoje }];
  registrarAgua(st, 3000, hoje);
  st.habitos[hoje] = ['proteina', 'sono', 'agua'];
  st.pausas[hoje] = 2;

  const { missoes, bau } = missoesDoDia(st, hoje);
  assert.equal(missoes.every((m) => m.concluida), true);
  assert.equal(bau.liberado, true);

  const antes = st.aventura.cristais;
  const rm = resgatarMissao(st, missoes[0].id, hoje);
  assert.ok(rm.cristais > 0);
  const rb = resgatarBauDiario(st, hoje);
  assert.equal(rb.cristais, RECOMPENSAS.bauDiario.cristais);
  assert.equal(st.aventura.cristais, antes + rm.cristais + rb.cristais);
  assert.equal(resgatarBauDiario(st, hoje), null);
});

test('loja respeita saldo, limite de 2 Gelos e permite equipar item comprado', () => {
  const st = estadoPadrao();
  st.aventura.cristais = 500;
  st.aventura.freezes = 1;

  assert.equal(comprarItem(st, 'streak_freeze').ok, true);
  assert.equal(st.aventura.freezes, 2);
  assert.equal(comprarItem(st, 'streak_freeze').motivo, 'limite');

  assert.equal(comprarItem(st, 'roupa_pride').ok, true);
  assert.equal(equiparItem(st, 'roupa', 'roupa_pride'), true);
  assert.equal(st.aventura.avatar.roupa, 'roupa_pride');
  assert.equal(equiparItem(st, 'chapeu', 'chapeu_coroa'), false);
});

test('time tem 6 coaches diversos incluindo Léo, com modo rodízio e único', () => {
  assert.equal(COACHES.length, 6);
  assert.ok(COACHES.some((c) => c.id === 'leo'));

  const st = estadoPadrao();
  st.aventura.coach = { modo: 'unico', id: 'leo' };
  assert.equal(escolherCoach(st, 'a').id, 'leo');
  assert.equal(escolherCoach(st, 'b').id, 'leo');

  st.aventura.coach = { modo: 'rodizio', id: 'leo' };
  const vistos = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map((s) => escolherCoach(st, s).id));
  assert.ok(vistos.size >= 2);
  assert.ok(nivelJogador(250).nivel >= 2);
});
