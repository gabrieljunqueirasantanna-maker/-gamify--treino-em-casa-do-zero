// Confere a arquitetura FOSS dual-engine (Piper VITS pt_BR + Kokoro-82M en-US)
// sem pitch-shifter (rubberband) e com cache determinístico por coach/idioma.

import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COACHES } from '../js/data/aventura.js';
import { VOZ_COACH, idFala, listarTodasFalas } from '../js/data/falas.js';
import { METADADOS_VOZES } from '../js/data/vozes_manifesto.js';

test('todas as 660 falas (PT-BR e EN) têm IDs únicos e válidos para cache sob demanda', () => {
  const pt = listarTodasFalas({ lang: 'pt' });
  const en = listarTodasFalas({ lang: 'en' });
  const todas = [...pt, ...en];

  assert.equal(pt.length, 330);
  assert.equal(en.length, 330);
  assert.equal(todas.length, 660);

  const ids = new Set();
  for (const item of todas) {
    assert.ok(!ids.has(item.id), `ID duplicado: ${item.id}`);
    ids.add(item.id);
    const partes = item.id.split(':');
    assert.equal(partes.length, 3, `Formato inválido de ID: ${item.id}`);
    assert.match(partes[2], /^[a-z0-9]{1,16}$/, `Hash inseguro para caminho de cache: ${item.id}`);
  }
});

test('falas principais de COACHES em aventura.js estão todas indexadas em falas.js', () => {
  const idsCatalogo = new Set([
    ...listarTodasFalas({ lang: 'pt' }).map((i) => i.id),
    ...listarTodasFalas({ lang: 'en' }).map((i) => i.id),
  ]);

  for (const c of COACHES) {
    for (const [cat, obj] of Object.entries(c.falas || {})) {
      for (const lang of ['pt', 'en']) {
        const frase = obj[lang];
        if (!frase) continue;
        const id = idFala(c.id, lang, frase);
        assert.ok(idsCatalogo.has(id), `Fala de aventura.js fora de falas.js (${c.id}.${cat}.${lang}): "${frase}"`);
      }
    }
  }
});

test('pt-BR usa 6 modelos nativos Piper pt_BR distintos, sem rubberband e com Dona Rosa contralto natural', async () => {
  const ids = Object.keys(METADADOS_VOZES);
  assert.equal(ids.length, 6);

  const modelosPt = new Set();
  const blendsEn = new Set();

  for (const id of ids) {
    const meta = METADADOS_VOZES[id];
    const voz = VOZ_COACH[id];
    assert.ok(voz, `Falta VOZ_COACH para ${id}`);
    assert.match(voz.stylePt, /português brasileiro/i, `${id}.stylePt deve pedir português brasileiro`);
    assert.match(meta.ptModelo, /pt_BR|pt-BR/, `${id}.ptModelo deve ser um modelo nativo pt_BR (${meta.ptModelo})`);
    assert.ok(meta.ptPitchHz >= 90 && meta.ptPitchHz <= 300, `${id}.ptPitchHz fora da faixa (${meta.ptPitchHz})`);

    modelosPt.add(meta.ptModelo);
    blendsEn.add(meta.enBlend);
  }

  assert.equal(modelosPt.size, 6, 'Cada coach deve ter seu próprio modelo nativo Piper pt_BR');
  assert.equal(blendsEn.size, 6, 'Cada coach deve ter blend único em en-US');

  // Dona Rosa: contralto natural mais grave que Maya, sem pitch-shift artificial
  assert.equal(VOZ_COACH.rosa.genero, 'f');
  assert.ok(METADADOS_VOZES.rosa.ptPitchHz < METADADOS_VOZES.maya.ptPitchHz, 'Dona Rosa deve ter F0 natural mais grave que Maya');
  assert.ok(METADADOS_VOZES.rosa.ptLengthScale >= 1.05, 'Dona Rosa deve falar em cadência calma e acolhedora');

  // Garante que o servidor não usa rubberband (que causava distorção nas vozes graves)
  const servidorJs = await readFile(new URL('../scripts/servidor.js', import.meta.url), 'utf8');
  assert.ok(!/rubberband\s*=/.test(servidorJs), 'scripts/servidor.js não deve aplicar filtro rubberband para evitar distorção');
});
