// Hearth — the hand-in program (Node 22, standard library only).
//
// It copies this repo's app/ and screenshots/ into the output directory and
// writes /output/dossier.json with the make.fun dossier library. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The dossier library is the kit's copy, unchanged, at vendor/makefun-frontend.ts.
// Nothing here reaches the network; the site is plain static files.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-frontend.ts';
import type { DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
// Fail fast with a plain message when the entrypoint page is missing,
// instead of copying everything and then failing inside the dossier step.
if (!existsSync(join(here, 'app', 'index.html'))) {
  console.error('main.ts: app/index.html is missing — nothing to hand in.');
  process.exitCode = 1;
  process.exit(1);
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
// Report what actually landed, so a partial copy is visible at a glance.
const appFiles = readdirSync(join(out, 'app')).filter((n) => !n.startsWith('.'));
const shotFiles = existsSync(join(out, 'screenshots'))
  ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
console.log(`main.ts: copied ${appFiles.length} app files, ${shotFiles.length} screenshots`);

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
  console.log(`main.ts: dossier written (${Object.keys(dossier).join(', ')})`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written — the dossier library refuses this entry:');
    for (const line of listRefusals(out)) console.error(`  ${line}`);
    console.error(`(library's own words: ${err.message})`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Every refusal the dossier library would raise for `dir`, one line each,
// found by walking app/ and screenshots/ the same way the library does.
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const appDir = join(dir, 'app');
  if (!existsSync(appDir)) {
    found.push('dossier: app/ is missing');
    return found;
  }
  let entries = 0;
  let bytes = 0;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    const abs = rel === '' ? appDir : join(appDir, rel);
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const relPath = rel === '' ? e.name : `${rel}/${e.name}`;
      entries += 1;
      const st = lstatSync(join(appDir, relPath));
      if (st.isDirectory()) stack.push(relPath);
      else if (st.isFile()) bytes += st.size;
      else found.push(`dossier: app/${relPath} is not a plain file`);
    }
  }
  if (entries > 993) found.push(`dossier cap: app/ has ${entries} entries (max 993)`);
  if (bytes > 16777216) found.push(`dossier cap: app/ is ${bytes} bytes (max 16777216)`);
  if (!existsSync(join(appDir, 'index.html'))) found.push('dossier: app/index.html is missing');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) found.push('dossier: screenshots/ is missing');
  else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      if (lstatSync(join(shotsDir, name)).size > 262144) found.push(`dossier cap: screenshots/${name} is over 256 KiB`);
    }
  }
  return found;
}
