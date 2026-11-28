// KeluargaKas hand-in (Node 22, standard library only).
// The site lives in app/ as plain static files and the screenshots in
// screenshots/. This program copies both into the output directory the
// grader gives it and writes dossier.json with the vendored make.fun
// library, so the judge reads exactly the site that was built here.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard: refuse a hand-in with the site or its screenshots missing, so a
// broken copy never reaches the grader silently.
if (!existsSync(join(repoRoot, 'app', 'index.html'))) throw new Error('app/index.html is missing');
if (!existsSync(join(repoRoot, 'screenshots')) || !existsSync(join(repoRoot, 'vendor', 'makefun-frontend.ts'))) {
  throw new Error('screenshots/ or vendor/makefun-frontend.ts is missing');
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
