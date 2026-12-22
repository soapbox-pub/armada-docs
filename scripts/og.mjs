/**
 * Draws the social card, `public/og.svg` and `og.png`: the app's card with the
 * docs' name, over the ASCII sea. Run it with `node scripts/og.mjs` after a change.
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const W = 1200;
const H = 630;
const TOP = 440;
const CELL = 10.8;
const LINE = 19;

/** The sea of `src/components/Sea.astro`: deep water to foam. */
const BANDS = [" .", ".,", ",-", "-~", "≈"];
const FILLS = ["#19e6e6", "#19e6e6", "#19e6e6", "#19e6e6", "#fb4d96"];
const ALPHA = [0.25, 0.35, 0.5, 0.7, 1];

const cols = Math.ceil(W / CELL);
const rows = Math.ceil((H - TOP) / LINE);
let sea = "";
for (let y = 0; y < rows; y++) {
  const near = 0.55 + 0.45 * (y / (rows - 1));
  const freq = 0.3 - 0.2 * near;
  const lines = BANDS.map(() => "");
  for (let x = 0; x < cols; x++) {
    const height =
      Math.sin(x * freq + 1.8 + y * 0.6) +
      0.6 * Math.sin(x * freq * 2.3 - 2.7 + y * 0.29) +
      0.4 * Math.sin(x * freq * 0.45 + 1 - y * 0.17);
    const n = Math.max(0, Math.min(0.999, 0.5 + height * (0.32 + 0.68 * near) * 0.25));
    const band = n > 0.8 ? 4 : Math.min(3, Math.floor((n / 0.8) * 4));
    lines.forEach((_, b) => (lines[b] += b === band ? BANDS[b][(x + y) % BANDS[b].length] : " "));
  }
  const fade = Math.min(1, (y + 1) / 5);
  lines.forEach((line, b) => {
    if (!line.trim()) return;
    sea += `<text x="0" y="${TOP + (y + 1) * LINE}" textLength="${(cols * CELL).toFixed(1)}" fill="${FILLS[b]}" opacity="${(ALPHA[b] * fade).toFixed(2)}">${line}</text>\n`;
  });
}

const logo = readFileSync("public/logo.svg", "utf8");
const paths = [...logo.matchAll(/\sd="([^"]+)"/g)].map((match) => match[1]);
/** The waves are the paths drawn low in the 128-unit box. */
const isWave = (d) => Number(d.match(/^M[\d.]+[ ,]([\d.]+)/)[1]) > 100;

/** The mark and the words, centred over the sea by `dx` and `dy`. */
const art = (dx, dy) => `<g transform="translate(${dx}, ${dy})">
<g transform="translate(112, 104) scale(2)">
${paths.map((d) => `<path d="${d}" fill="${isWave(d) ? "#19e6e6" : "#fb4d96"}"/>`).join("\n")}
</g>
<g font-family="'JetBrains Mono','Courier New',monospace">
<text x="400" y="230" font-size="92" font-weight="700" letter-spacing="2" fill="#f1e7d2">armada<tspan font-size="52" font-weight="400" letter-spacing="6" dx="18" fill="#b5a47c">docs</tspan></text>
<text x="402" y="288" font-size="26" letter-spacing="1" fill="#fb4d96" xml:space="preserve"><tspan fill="#19e6e6">$ </tspan>how it works, and how to run your own</text>
</g>
</g>`;

/** Text is as wide as the font that draws it, so measure the art, then place it. */
const drawn = await sharp(Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${art(0, 0)}</svg>`))
  .trim()
  .toBuffer({ resolveWithObject: true });
const dx = Math.round((W - drawn.info.width) / 2 + drawn.info.trimOffsetLeft);
const dy = Math.round((TOP + LINE - drawn.info.height) / 2 + drawn.info.trimOffsetTop);

const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Armada Docs">
<rect width="${W}" height="${H}" fill="#100b15"/>
${art(dx, dy)}
<g font-family="'JetBrains Mono','Courier New',monospace" font-size="18" font-weight="700" xml:space="preserve">
${sea}</g>
</svg>
`;
writeFileSync("public/og.svg", svg);
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile("public/og.png");
