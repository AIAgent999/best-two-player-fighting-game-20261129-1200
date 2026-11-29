// Ember Clash — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library (vendor/makefun-game.ts).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: game/ at most 993 entries / 48 MiB, index.html at most 1 MiB,
// screenshots at most 4 files of 256 KiB each, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written — buildDossier refused the entry:`);
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first refusal: ${err.message})`);
  process.exitCode = 1;
}

// Every cap buildDossier would refuse on, one line each, so a local run shows them all
// instead of only the first. Walks game/ and screenshots/ the same way buildDossier does.
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');

  // game/: plain files and directories only, entry and byte caps, index.html present and small.
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes: number | undefined;
  const walk = (path: string, rel: string): void => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel || 'game/'} cannot be read`);
      return;
    }
    for (const item of items) {
      const childRel = rel ? `${rel}/${item.name}` : item.name;
      entries++;
      if (Buffer.byteLength(childRel) > 1000) {
        found.push(`dossier cap: game/${childRel} is a path of ${fmt(Buffer.byteLength(childRel))} bytes (max 1,000)`);
      }
      const child = join(path, item.name);
      const st = lstatSync(child);
      if (st.isDirectory()) walk(child, childRel);
      else if (st.isFile()) {
        bytes += st.size;
        if (childRel === 'index.html') indexBytes = st.size;
      } else {
        found.push(`dossier: game/${childRel} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  };
  if (!existsSync(gameDir)) {
    found.push('dossier: game/ is missing or not a directory');
  } else {
    walk(gameDir, '');
    if (entries > 993) found.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max 993)`);
    if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${fmt(bytes)} bytes (max 50,331,648)`);
    if (indexBytes === undefined) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: 1–4 PNG/JPEG files, each at most 256 KiB, names of letters/digits/._-
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${maxShots}): ${shots.join(', ')}`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
    }
  }
  return found;
}
