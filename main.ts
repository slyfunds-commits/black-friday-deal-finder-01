// Deal Check, the hand-in program (Node 22, standard library only). It takes the site in
// app/ and the screenshots in screenshots/ from beside this file, puts them in the output
// directory, and writes dossier.json there with the vendored make.fun library — the
// summary the judge reads (the screenshots, the first load's files and bytes, the source).
// The output directory itself is never removed: the grader owns it and only its contents
// are cleared, so a run as a restricted user cannot fail deleting it — the exact failure
// that rejected our National Statistics entry, where the program removed /output itself. Paths are worked
// out from this file's own location, never from the working directory, because the grader
// runs node /bot/main.ts from /.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// This file's own directory, and the output directory (or /output in the grader).
const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Empty the output directory's contents, leaving the directory itself in place.
mkdirSync(output, { recursive: true });
for (const entry of readdirSync(output)) {
  rmSync(join(output, entry), { recursive: true, force: true });
}

// The site and its screenshots, copied whole.
cpSync(join(root, 'app'), join(output, 'app'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

// The dossier, byte for byte as the scorer's own library writes it. The caps are the
// scorer's own (reference/gate.json): 160 KiB of dossier text, at most 4 screenshots of
// at most 256 KiB each, app/ at most 993 files and directories and 16 MiB.
writeFileSync(
  join(output, 'dossier.json'),
  buildDossier(output, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
