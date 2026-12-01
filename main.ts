// main.ts — Sunpatch Garden hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from vendor/makefun-game.ts.
// All paths resolve from this file's location, never from the working
// directory, and every output directory is created before it is written.
import { cp, mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const DOSSIER_TEXT_MAX_BYTES = 163840;

async function copyTreeSorted(src: string, dest: string): Promise<void> {
  await mkdir(dest, { recursive: true });
  const entries = (await readdir(src, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyTreeSorted(from, to);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

async function main(): Promise<void> {
  const gameDir = join(REPO_ROOT, "game");
  const shotsDir = join(REPO_ROOT, "screenshots");
  const outGameDir = join(OUTPUT_DIR, "game");
  const outShotsDir = join(OUTPUT_DIR, "screenshots");
  await mkdir(OUTPUT_DIR, { recursive: true });
  await copyTreeSorted(gameDir, outGameDir);
  await copyTreeSorted(shotsDir, outShotsDir);
  // Fail loudly instead of handing in an empty game: the gate rejects a
  // dossier built from missing files, so check the essentials first.
  const gameFiles = await readdir(outGameDir);
  if (!gameFiles.includes("index.html")) {
    throw new Error("game/index.html is missing from the output");
  }
  const shotFiles = (await readdir(outShotsDir)).filter((f) => !f.startsWith("."));
  if (shotFiles.length < 3 || shotFiles.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
  }
  const dossier = await buildDossier(REPO_ROOT, {
    text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
  });
  await writeFile(join(OUTPUT_DIR, "dossier.json"), dossier);
  console.log(
    `Sunpatch Garden: ${gameFiles.length} game files, ${shotFiles.length} screenshots, dossier ${dossier.length} bytes`,
  );
}

await main();
