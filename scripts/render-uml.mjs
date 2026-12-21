#!/usr/bin/env node
/**
 * Rend les diagrammes PlantUML de docs/uml/ en SVG et PNG.
 *
 * Utilise le serveur de rendu officiel plantuml.com : aucune installation de
 * Java ni de Graphviz n'est requise sur le poste ni dans la CI.
 *
 * Usage : node scripts/render-uml.mjs
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { join } from 'node:path';
import process from 'node:process';

const SOURCE_DIR = 'docs/uml';
const OUTPUT_DIR = join(SOURCE_DIR, 'images');
const SERVER = 'https://www.plantuml.com/plantuml';
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/** Encodage base64 propre à PlantUML (alphabet et ordre de bits spécifiques). */
function encode(buffer) {
  let out = '';
  for (let i = 0; i < buffer.length; i += 3) {
    const [b1, b2 = 0, b3 = 0] = [buffer[i], buffer[i + 1], buffer[i + 2]];
    out +=
      ALPHABET[b1 >> 2] +
      ALPHABET[((b1 & 3) << 4) | (b2 >> 4)] +
      ALPHABET[((b2 & 15) << 2) | (b3 >> 6)] +
      ALPHABET[b3 & 63];
  }
  return out;
}

mkdirSync(OUTPUT_DIR, { recursive: true });

const sources = readdirSync(SOURCE_DIR).filter((f) => f.endsWith('.puml'));
if (sources.length === 0) {
  console.error(`Aucun fichier .puml trouvé dans ${SOURCE_DIR}`);
  process.exit(1);
}

let failures = 0;

for (const file of sources) {
  const key = encode(deflateRawSync(readFileSync(join(SOURCE_DIR, file)), { level: 9 }));

  for (const format of ['svg', 'png']) {
    const response = await fetch(`${SERVER}/${format}/${key}`);
    if (!response.ok) {
      console.error(`✗ ${file} (${format}) — HTTP ${response.status}`);
      failures += 1;
      continue;
    }

    const body = Buffer.from(await response.arrayBuffer());

    // Le serveur répond 200 même sur erreur de syntaxe : il faut inspecter le rendu.
    if (format === 'svg' && /Syntax Error|cannot be parsed/i.test(body.toString())) {
      console.error(`✗ ${file} — erreur de syntaxe PlantUML`);
      failures += 1;
      continue;
    }

    writeFileSync(join(OUTPUT_DIR, file.replace('.puml', `.${format}`)), body);
  }

  if (failures === 0) console.log(`✓ ${file}`);
}

if (failures > 0) {
  console.error(`\n${failures} rendu(s) en échec.`);
  process.exit(1);
}

console.log(`\n${sources.length} diagrammes rendus dans ${OUTPUT_DIR}`);
