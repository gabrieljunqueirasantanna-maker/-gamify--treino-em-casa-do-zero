// Testes da biblioteca de falas bilíngues dos coaches e metadados de voz TTS.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COACHES } from '../js/data/aventura.js';
import { ORDEM_TREINO } from '../js/data/trilhas.js';
import { FALAS_COACH, VOZ_COACH, escolherFala, listarTodasFalas } from '../js/data/falas.js';

const VOZES_VALIDAS = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

test('todos os 6 coaches têm configuração TTS válida', () => {
  for (const c of COACHES) {
    const v = VOZ_COACH[c.id];
    assert.ok(v, `coach ${c.id} sem VOZ_COACH`);
    assert.ok(VOZES_VALIDAS.has(v.voice), `voz inválida para ${c.id}: ${v.voice}`);
    assert.ok(v.stylePt.length > 10);
    assert.ok(v.styleEn.length > 10);
  }
});

test('cada coach tem falas específicas para todos os 7 exercícios em PT e EN', () => {
  for (const c of COACHES) {
    const banco = FALAS_COACH[c.id];
    assert.ok(banco, `coach ${c.id} sem falas`);
    for (const trilhaId of ORDEM_TREINO) {
      const ex = banco.exercicios[trilhaId];
      assert.ok(ex, `${c.id} sem falas para ${trilhaId}`);
      assert.ok(ex.pt.length >= 2, `${c.id}/${trilhaId} precisa de >=2 falas PT`);
      assert.ok(ex.en.length >= 2, `${c.id}/${trilhaId} precisa de >=2 falas EN`);
    }
  }
});

test('biblioteca total tem alta variedade em PT e EN com IDs únicos', () => {
  const pt = listarTodasFalas({ lang: 'pt' });
  const en = listarTodasFalas({ lang: 'en' });
  assert.ok(pt.length >= 300, `esperava >=300 falas PT, obteve ${pt.length}`);
  assert.ok(en.length >= 300, `esperava >=300 falas EN, obteve ${en.length}`);
  assert.equal(new Set(pt.map((f) => f.id)).size, pt.length, 'IDs PT devem ser únicos');
  assert.equal(new Set(en.map((f) => f.id)).size, en.length, 'IDs EN devem ser únicos');
});

test('escolherFala prioriza exercício específico e evita repetição imediata', () => {
  const primeira = escolherFala('leo', 'treino', { lang: 'pt', trilhaId: 'agachamento' });
  const segunda = escolherFala('leo', 'treino', { lang: 'pt', trilhaId: 'agachamento' });
  assert.ok(FALAS_COACH.leo.exercicios.agachamento.pt.includes(primeira));
  assert.ok(FALAS_COACH.leo.exercicios.agachamento.pt.includes(segunda));
  assert.notEqual(primeira, segunda);
});
