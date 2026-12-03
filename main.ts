// SHIFT — hand-in program. Copies game/ and screenshots/ from this
// repository into the output directory and writes the dossier the
// judges read, using the house library in vendor/ exactly as shipped.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty: the text cap shapes the dossier's
// bytes; the rest only refuse an entry that breaks them.
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(repoRoot, part), join(out, part), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`handed in: game/ + screenshots/ -> ${out}, dossier ${dossier.length} bytes`);
} catch (err) {
  console.error(`hand-in refused: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
