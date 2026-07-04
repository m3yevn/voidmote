import { copyFileSync, existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const playDir = join(root, "public", "play");
if (!existsSync(playDir)) mkdirSync(playDir, { recursive: true });
console.log("Play build → public/play/");
