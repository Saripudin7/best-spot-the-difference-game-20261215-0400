// SPDX-License-Identifier: MIT
// main.ts — hands Twin Postcards in: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json there with the
// kit library's buildDossier, byte for byte as the grader rebuilds it.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
// Clear any previous hand-in so both runs write exactly the same bytes.
for (const name of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}
cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`Twin Postcards handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${outputDir}`);
