/**
 * Downloads the small Indian-English Vosk model into Android assets.
 * Run once (or when assets are missing) before building the APK.
 *
 *   node scripts/download-vosk-model.mjs
 */
import { createWriteStream, existsSync, mkdirSync, rmSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { execFileSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const assetDir = join(root, "android", "app", "src", "main", "assets", "model-en-in");
const marker = join(assetDir, "am", "final.mdl");
const MODEL_URL =
  "https://alphacephei.com/vosk/models/vosk-model-small-en-in-0.4.zip";
const zipPath = join(root, "android", "app", "src", "main", "assets", "model-en-in.zip");

const uuidPath = join(assetDir, "uuid");

if (existsSync(marker)) {
  if (!existsSync(uuidPath)) {
    const { randomUUID } = await import("node:crypto");
    const { writeFileSync } = await import("node:fs");
    writeFileSync(uuidPath, randomUUID(), "utf8");
    console.log("Added missing uuid file to existing Vosk model");
  }
  console.log("Vosk model already present at android/app/src/main/assets/model-en-in");
  process.exit(0);
}

mkdirSync(dirname(zipPath), { recursive: true });
console.log("Downloading Vosk model (~36MB)…");

const response = await fetch(MODEL_URL);
if (!response.ok || !response.body) {
  console.error(`Download failed: ${response.status} ${response.statusText}`);
  process.exit(1);
}

await pipeline(Readable.fromWeb(response.body), createWriteStream(zipPath));

if (existsSync(assetDir)) {
  rmSync(assetDir, { recursive: true, force: true });
}
mkdirSync(assetDir, { recursive: true });

console.log("Extracting…");
try {
  // Prefer PowerShell Expand-Archive on Windows; unzip elsewhere.
  if (process.platform === "win32") {
    const tempExtract = join(dirname(zipPath), "_vosk_extract");
    if (existsSync(tempExtract)) {
      rmSync(tempExtract, { recursive: true, force: true });
    }
    execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${tempExtract}' -Force`,
      ],
      { stdio: "inherit" }
    );
    // Zip root is usually vosk-model-small-en-in-0.4/
    const inner = join(tempExtract, "vosk-model-small-en-in-0.4");
    const source = existsSync(inner) ? inner : tempExtract;
    execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        `Copy-Item -Path '${source}\\*' -Destination '${assetDir}' -Recurse -Force`,
      ],
      { stdio: "inherit" }
    );
    rmSync(tempExtract, { recursive: true, force: true });
  } else {
    execFileSync("unzip", ["-o", zipPath, "-d", dirname(zipPath)], {
      stdio: "inherit",
    });
    const inner = join(dirname(zipPath), "vosk-model-small-en-in-0.4");
    if (existsSync(inner)) {
      execFileSync("cp", ["-R", `${inner}/.`, assetDir], { stdio: "inherit" });
      rmSync(inner, { recursive: true, force: true });
    }
  }
} finally {
  if (existsSync(zipPath)) {
    rmSync(zipPath, { force: true });
  }
}

if (!existsSync(marker)) {
  console.error("Extract finished but model marker file is missing:", marker);
  process.exit(1);
}

if (!existsSync(uuidPath)) {
  const { randomUUID } = await import("node:crypto");
  const { writeFileSync } = await import("node:fs");
  writeFileSync(uuidPath, randomUUID(), "utf8");
}

console.log("Vosk model ready:", assetDir);
