#!/usr/bin/env node
/**
 * Generates brand profile images (SVG + PNG + JPG) for every variant.
 * Design mirrors the landing page exactly: Midnight Galaxy background,
 * BookOpen icon in a rounded-2xl container, app name (tracking-tight),
 * and tagline (text-zinc-300).
 *
 * Run: node scripts/generate-brand-assets.js
 * Output: public/brand/<name>-profile.{svg,png,jpg}
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const BRAND_DIR = path.join(__dirname, '..', 'public', 'brand');
const FONTS_DIR = path.join(__dirname, '..', 'public', 'fonts');

// ── Variants ──────────────────────────────────────────────────────────────────
// Add an entry here to produce a new set of profile images.
const VARIANTS = [
  { name: 'tramia',      label: 'TramIA',     tagline: 'Tu historia, a tu ritmo.' },
  { name: 'storyforge',  label: 'Storyforge',  tagline: 'Your story, your pace.'   },
];

// ── Fonts ─────────────────────────────────────────────────────────────────────
// Embed Nunito Sans as base64 @font-face so librsvg uses the actual font
// instead of falling back to the system sans-serif (Noto Sans on this host).
function loadFontB64(weight) {
  const p = path.join(FONTS_DIR, `nunito-sans-latin-${weight}.ttf`);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p).toString('base64');
}

const FONT_800_B64 = loadFontB64(800);
const FONT_400_B64 = loadFontB64(400);

function fontFaceBlock() {
  const rules = [];
  if (FONT_800_B64) rules.push(
    `@font-face{font-family:'Nunito Sans';font-style:normal;font-weight:800;` +
    `src:url('data:font/truetype;base64,${FONT_800_B64}') format('truetype');}`
  );
  if (FONT_400_B64) rules.push(
    `@font-face{font-family:'Nunito Sans';font-style:normal;font-weight:400;` +
    `src:url('data:font/truetype;base64,${FONT_400_B64}') format('truetype');}`
  );
  return rules.length ? `<style>${rules.join('')}</style>` : '';
}

// ── SVG template ──────────────────────────────────────────────────────────────
//
// Layout (all values in px, 1200×1200 canvas, content centered at y=600):
//
//   Icon container  460×460  y=270–730   rounded-2xl → rx=115 (= 16/64 × 460)
//   BookOpen icon   ~288 wide (62.6%)    centered at (600, 500)
//   App name                 baseline y=853  text-5xl font-extrabold tracking-tight
//   Tagline                  baseline y=913  text-lg text-zinc-300
//
// Background layers (rendered in order, matching landing page):
//   1. #09090b base
//   2. bg-gradient-to-br from-purple-950/50  (linear top-left → bottom-right)
//   3. radial-gradient ellipse at top-left   from-purple-800/25
//   4. radial-gradient ellipse at bottom-right from-indigo-900/20
//   5. Cosmic nebula glow  top-1/4 center  w-600 h-400  purple-600/8  blur-120
//   6. Star grid  radial-gradient 1px dots 48px spacing  opacity-[0.04]
//
function buildSvg(label, tagline) {
  // text-5xl = 48px; scale to 1200px canvas (~2.3×). Shorter names get more room.
  const nameFontSize = label.length <= 6 ? 110 : 96;
  // tracking-tight = letter-spacing: -0.025em
  const nameLetterSpacing = -(nameFontSize * 0.025).toFixed(2);

  // BookOpen (24×24 viewBox) scale×12 → 288px (62.6% of 460px container),
  // centered at (600, 500): translate = center − 12×scale = (600−144, 500−144)
  const ICON_TRANSFORM = 'translate(456,356) scale(12)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  ${fontFaceBlock()}
  <defs>
    <!-- bg-gradient-to-br from-purple-950/50 via-zinc-950 to-zinc-950 -->
    <!-- purple-950 = #3b0764 -->
    <linearGradient id="linearBR" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"  stop-color="#3b0764" stop-opacity="0.50"/>
      <stop offset="55%" stop-color="#3b0764" stop-opacity="0"/>
    </linearGradient>

    <!-- radial-gradient(ellipse at top left) from-purple-800/25 -->
    <!-- purple-800 = #6b21a8 -->
    <radialGradient id="radialTL" cx="0%" cy="0%" r="75%">
      <stop offset="0%"   stop-color="#6b21a8" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#6b21a8" stop-opacity="0"/>
    </radialGradient>

    <!-- radial-gradient(ellipse at bottom right) from-indigo-900/20 -->
    <!-- indigo-900 = #312e81 -->
    <radialGradient id="radialBR" cx="100%" cy="100%" r="60%">
      <stop offset="0%"   stop-color="#312e81" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#312e81" stop-opacity="0"/>
    </radialGradient>

    <!-- Cosmic nebula glow: blur-[120px] → feGaussianBlur stdDeviation≈60 -->
    <filter id="nebulaBlur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="60"/>
    </filter>

    <!-- Star grid: radial-gradient(circle, rgba(230,230,250,.8) 1px, transparent 1px) -->
    <!-- backgroundSize: 48px 48px  ·  opacity-[0.04] applied on the rect -->
    <pattern id="starGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <circle cx="24" cy="24" r="1" fill="rgba(230,230,250,0.8)"/>
    </pattern>
  </defs>

  <!-- ── Background ─────────────────────────────────────────────────────── -->
  <rect width="1200" height="1200" fill="#09090b"/>
  <rect width="1200" height="1200" fill="url(#linearBR)"/>
  <rect width="1200" height="1200" fill="url(#radialTL)"/>
  <rect width="1200" height="1200" fill="url(#radialBR)"/>

  <!-- Cosmic nebula glow: top-1/4 (y=300) left-1/2 (x=600), w-[600px] h-[400px], purple-600/8 -->
  <!-- purple-600 = #9333ea -->
  <ellipse cx="600" cy="300" rx="300" ry="200"
           fill="#9333ea" opacity="0.08" filter="url(#nebulaBlur)"/>

  <!-- Star grid opacity-[0.04] -->
  <rect width="1200" height="1200" fill="url(#starGrid)" opacity="0.04"/>

  <!-- ── Icon container ─────────────────────────────────────────────────── -->
  <!-- w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/30   -->
  <!-- Scaled 460×460, centered (600,500). rounded-2xl: 16/64 × 460 = 115   -->
  <!-- purple-600/20 = rgba(147,51,234,0.20)  purple-500/30 = rgba(168,85,247,0.30) -->
  <rect x="370" y="270" width="460" height="460" rx="115" ry="115"
        fill="rgba(147,51,234,0.20)"
        stroke="rgba(168,85,247,0.30)"
        stroke-width="3"/>

  <!-- ── BookOpen icon ──────────────────────────────────────────────────── -->
  <!-- purple-400 = #c084fc -->
  <g transform="${ICON_TRANSFORM}"
     fill="none" stroke="#c084fc" stroke-width="1.67"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </g>

  <!-- ── App name: text-5xl font-extrabold text-white tracking-tight ─────── -->
  <!-- tracking-tight = letter-spacing -0.025em -->
  <text x="600" y="853"
        text-anchor="middle"
        font-family="'Nunito Sans', sans-serif"
        font-size="${nameFontSize}"
        font-weight="800"
        letter-spacing="${nameLetterSpacing}"
        fill="white">${label}</text>

  <!-- ── Tagline: text-zinc-300 text-lg ────────────────────────────────── -->
  <!-- text-zinc-300 = #d4d4d8  ·  text-lg = 18px scaled ~×2.3 = 41px -->
  <text x="600" y="913"
        text-anchor="middle"
        font-family="'Nunito Sans', sans-serif"
        font-size="41"
        font-weight="400"
        fill="#d4d4d8">${tagline}</text>
</svg>`;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  if (!FONT_800_B64 || !FONT_400_B64) {
    console.warn('Warning: one or more Nunito Sans TTF files missing in public/fonts/ — text may render in a fallback font.');
  }

  fs.mkdirSync(BRAND_DIR, { recursive: true });

  for (const { name, label, tagline } of VARIANTS) {
    const base = path.join(BRAND_DIR, `${name}-profile`);
    const svg  = buildSvg(label, tagline);

    fs.writeFileSync(`${base}.svg`, svg);

    const pngInfo = await sharp(Buffer.from(svg)).png().toFile(`${base}.png`);
    const jpgInfo = await sharp(Buffer.from(svg)).jpeg({ quality: 95 }).toFile(`${base}.jpg`);

    console.log(`${name}-profile  SVG written · PNG ${kb(pngInfo.size)} · JPG ${kb(jpgInfo.size)}`);
  }
}

function kb(bytes) {
  return `${(bytes / 1024).toFixed(0)} KB`;
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
