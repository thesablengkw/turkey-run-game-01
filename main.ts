import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

fs.mkdirSync(outDir, { recursive: true });

for (const name of ["game", "screenshots"]) {
  const src = path.join(here, name);
  const dst = path.join(outDir, name);
  if (fs.existsSync(src)) fs.cpSync(src, dst, { recursive: true });
  else fs.mkdirSync(dst, { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const result = buildDossier(outDir, caps);
const dossierPath = path.join(outDir, "dossier.json");
// buildDossier returns the dossier bytes (Uint8Array) — write them raw.
// JSON-stringifying the byte array would inflate it ~12x and break the
// gate's byte-for-byte dossier match.
if (typeof result === "string") {
  fs.writeFileSync(dossierPath, result);
} else if (result instanceof Uint8Array) {
  fs.writeFileSync(dossierPath, result);
} else if (result !== undefined && result !== null) {
  fs.writeFileSync(dossierPath, JSON.stringify(result));
} else if (!fs.existsSync(dossierPath)) {
  fs.writeFileSync(dossierPath, "{}");
}
