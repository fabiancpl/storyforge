#!/usr/bin/env node
/**
 * Generates src/app/favicon.ico from the BookOpen glyph (mirrors src/app/icon.svg)
 * on a purple rounded-square background.
 *
 * Color hierarchy matches the rounded-2xl icon container used in
 * public/brand/ assets and the landing page. The brand container uses
 * semi-transparent purple over the #09090b Midnight Galaxy background;
 * here we pre-multiply those rgba values against #09090b so the favicon
 * renders the same deep-violet look against any page background.
 *
 *   bg     rgba(147,51,234,0.20) over #09090b → #251138  (purple-600/20)
 *   border rgba(168,85,247,0.30) over #09090b → #392052  (purple-500/30)
 *   stroke #c084fc                                       (purple-400)
 *
 * Run: node scripts/generate-favicon.js
 * Output: src/app/favicon.ico (multi-resolution: 16, 32, 48, 64, 128, 256)
 */

const sharp = require('sharp');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const OUT_ICO = path.join(__dirname, '..', 'src', 'app', 'favicon.ico');
const SIZES = [16, 32, 48, 64, 128, 256];

const BG = '#3b0764';
const BORDER = '#6b21a8';
const STROKE = '#c084fc';

// Render the source SVG at 512 so strokes antialias cleanly at every
// downscaled output size. rounded-2xl proportion: r = 0.22 × size.
function buildSvg(size = 512) {
  const r = Math.round(size * 0.22);
  const borderW = Math.max(2, Math.round(size * 0.035));
  // BookOpen viewBox is 24×24. Brand asset renders it at 62.6% of the
  // container width — match that ratio here.
  const iconScale = (size * 0.62) / 24;
  const iconOffset = (size - 24 * iconScale) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect x="${borderW / 2}" y="${borderW / 2}"
        width="${size - borderW}" height="${size - borderW}"
        rx="${r}" ry="${r}"
        fill="${BG}" stroke="${BORDER}" stroke-width="${borderW}"/>
  <g transform="translate(${iconOffset},${iconOffset}) scale(${iconScale})"
     fill="none" stroke="${STROKE}" stroke-width="2.2"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 7v14"/>
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>
  </g>
</svg>`;
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'favicon-'));
  const svgBuf = Buffer.from(buildSvg(512));
  const pngPaths = [];

  for (const size of SIZES) {
    const out = path.join(tmpDir, `${size}.png`);
    await sharp(svgBuf)
      .resize(size, size, { kernel: 'lanczos3' })
      .png()
      .toFile(out);
    pngPaths.push(out);
  }

  execSync(`convert ${pngPaths.map(p => `"${p}"`).join(' ')} "${OUT_ICO}"`, { stdio: 'inherit' });

  const { size } = fs.statSync(OUT_ICO);
  console.log(`Wrote ${OUT_ICO} (${(size / 1024).toFixed(1)} KB, sizes: ${SIZES.join(', ')})`);

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
