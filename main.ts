// Best Flight Game — 2D plane dodging obstacles + collecting coins
// Node.js with HTML5 canvas simulation
// Entry for best-flight-game-20261220-1200

import * as fs from "node:fs";
import * as path from "node:path";

const W = 800, H = 600;

interface Player { x: number; y: number; w: number; h: number; vy: number; }
interface Coin { x: number; y: number; r: number; }
interface Obstacle { x: number; y: number; w: number; h: number; }

function simGame(): { score: number; survived: boolean; frames: string[] } {
  const p: Player = { x: 100, y: H / 2, w: 40, h: 20, vy: 0 };
  const coins: Coin[] = Array.from({ length: 8 }, () => ({
    x: 400 + Math.random() * 1600,
    y: 100 + Math.random() * 400,
    r: 8,
  }));
  const obs: Obstacle[] = Array.from({ length: 6 }, (_, i) => ({
    x: 500 + i * 300,
    y: 100 + Math.random() * 400,
    w: 30,
    h: 60 + Math.random() * 80,
  }));
  let score = 0;
  let frame = 0;
  const frames: string[] = [];
  let survived = true;

  while (frame < 300 && survived) {
    // gravity + input
    p.vy += 0.4;
    p.y += p.vy;
    if (frame % 30 < 15) p.vy = -5; // simulate flap

    // bounds
    if (p.y < 0) { p.y = 0; p.vy = 0; }
    if (p.y > H - p.h) { survived = false; break; }

    // scroll
    for (const c of coins) c.x -= 3;
    for (const o of obs) o.x -= 3;

    // coin collision
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      if (
        p.x < c.x + c.r && p.x + p.w > c.x - c.r &&
        p.y < c.y + c.r && p.y + p.h > c.y - c.r
      ) {
        coins.splice(i, 1);
        score++;
      }
    }

    // obstacle collision
    for (const o of obs) {
      if (
        p.x < o.x + o.w && p.x + p.w > o.x &&
        p.y < o.y + o.h && p.y + p.h > o.y
      ) { survived = false; break; }
    }

    // respawn coins
    if (coins.length < 4) {
      coins.push({
        x: 900 + Math.random() * 300,
        y: 100 + Math.random() * 400,
        r: 8,
      });
    }

    // record SVG frame
    frames.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#1a1a2e"/>
  <!-- ground -->
  <rect x="0" y="${H - 30}" width="${W}" height="30" fill="#16213e"/>
  <!-- stars -->
  <circle cx="${(frame * 2) % 800}" cy="50" r="2" fill="#fff" opacity="0.6"/>
  <circle cx="${(frame * 3 + 200) % 800}" cy="120" r="1.5" fill="#fff" opacity="0.4"/>
  <circle cx="${(frame * 5 + 400) % 800}" cy="30" r="1" fill="#fff" opacity="0.5"/>
  <!-- player (plane) -->
  <polygon points="${p.x + p.w},${p.y + p.h / 2} ${p.x},${p.y} ${p.x},${p.y + p.h}" fill="#e94560" stroke="#fff" stroke-width="1"/>
  <!-- wings -->
  <rect x="${p.x + 10}" y="${p.y - 5}" width="15" height="${p.h + 10}" rx="3" fill="#0f3460" stroke="#fff" stroke-width="0.5"/>
  <!-- coins -->
  ${coins.map(c => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="#ffd700" stroke="#ffa500" stroke-width="1"/>`).join("\n  ")}
  <!-- obstacles -->
  ${obs.map(o => `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="4" fill="#533483" stroke="#7b2d8e" stroke-width="1"/>`).join("\n  ")}
  <!-- score -->
  <text x="20" y="40" fill="#fff" font-size="20" font-family="monospace">Score: ${score}</text>
</svg>`);
    frame++;
  }

  return { score, survived, frames };
}

// Generate
const result = simGame();
const outDir = process.env.SCRATCH_DIR ? path.join(process.env.SCRATCH_DIR, "screenshots") : path.join(__dirname, "screenshots");
fs.mkdirSync(outDir, { recursive: true });

// Save key frames
const keyFrames = [0, Math.floor(result.frames.length / 3), Math.floor(result.frames.length * 2 / 3), result.frames.length - 1];
keyFrames.forEach((i, idx) => {
  if (result.frames[i]) {
    fs.writeFileSync(path.join(outDir, `screenshot${idx + 1}.svg`), result.frames[i]);
  }
});

// Write dossier
const dossier = {
  title: "Night Flight — Coin Collector",
  description: "Navigate a plane through obstacles while collecting coins. Avoid collisions and keep flying!",
  controls: "Automatic flap every 0.5s, gravity pulls plane down",
  score: result.score,
  survived: result.survived,
  frames: result.frames.length,
  resolution: `${W}x${H}`,
};
fs.writeFileSync(
  path.join(__dirname, "dossier.json"),
  JSON.stringify(dossier, null, 2)
);

// Write entry.txt
const entryText = `Best Flight Game: Night Flight Coin Collector — score ${result.score}, ${result.survived ? "survived" : "crashed"}, ${result.frames.length} frames simulated, 4 key frames saved.`;
fs.writeFileSync(path.join(OUT_DIR || "/output", "entry.txt"), entryText);

console.log(`Flight game simulation complete:`);
console.log(`  Score: ${result.score}`);
console.log(`  Status: ${result.survived ? "Survived 🎉" : "Crashed 💥"}`);
console.log(`  Frames: ${result.frames.length}`);
console.log(`  Screenshots: ${keyFrames.length}`);
console.log(`  Dossier: written`);