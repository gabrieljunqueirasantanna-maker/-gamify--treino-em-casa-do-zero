// Monta a pasta estática www/ usada pelo Capacitor para empacotar o APK Android
// (copia apenas os arquivos do webapp, sem node_modules, modelos TTS ou testes).

import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DESTINO = join(RAIZ, 'www');

const OBRIGATORIOS = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'css',
  'js',
  'icons',
];

const OPCIONAIS = [
  'audio',
];

rmSync(DESTINO, { recursive: true, force: true });
mkdirSync(DESTINO, { recursive: true });

for (const item of OBRIGATORIOS) {
  cpSync(join(RAIZ, item), join(DESTINO, item), { recursive: true });
}

for (const item of OPCIONAIS) {
  const origem = join(RAIZ, item);
  if (existsSync(origem)) {
    cpSync(origem, join(DESTINO, item), { recursive: true });
  }
}

console.log(`Bundle web preparado em ${DESTINO}`);
