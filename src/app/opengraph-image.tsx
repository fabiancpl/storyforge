import { ImageResponse } from 'next/og';
import { t } from '@/lib/i18n';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Nunito Sans static TTF instances (basic Latin, U+0000-00FF) extracted from the
// variable-font woff2 that next/font/google downloads, using fontTools instancer:
//   python3 -c "from fontTools.ttLib import TTFont
//               from fontTools.varLib.instancer import instantiateVariableFont
//               for w in [400,800]:
//                 f=TTFont('<woff2>'); instantiateVariableFont(f,{'wght':w},inplace=True)
//                 f.flavor=None; f.save(f'public/fonts/nunito-sans-latin-{w}.ttf')"
// Satori does not support variable fonts, so static instances are required.
function loadNunitoFont(weight: 400 | 800): ArrayBuffer | null {
  try {
    const buf = fs.readFileSync(
      path.join(process.cwd(), 'public', 'fonts', `nunito-sans-latin-${weight}.ttf`),
    );
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  } catch {
    return null;
  }
}

export default function OgImage() {
  const font800 = loadNunitoFont(800);
  const fonts = font800
    ? [{ name: 'Nunito Sans', data: font800, style: 'normal' as const, weight: 800 as const }]
    : [];

  // font-size scales down for longer names (same rule as the brand asset script)
  const nameFontSize = t.app.name.length <= 6 ? 76 : 62;
  // tracking-tight = -0.025em
  const nameLetterSpacing = -(nameFontSize * 0.025);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: '#09090b',
          overflow: 'hidden',
        }}
      >
        {/* ── Background layers ──────────────────────────────────────────── */}

        {/* bg-gradient-to-br from-purple-950/50 via-zinc-950 to-zinc-950 */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'linear-gradient(135deg, rgba(59,7,100,0.50) 0%, rgba(59,7,100,0) 55%)',
        }} />

        {/* radial-gradient(ellipse at top left) from-purple-800/25 */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 0% 0%, rgba(107,33,168,0.25) 0%, transparent 75%)',
        }} />

        {/* radial-gradient(ellipse at bottom right) from-indigo-900/20 */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 100% 100%, rgba(49,46,129,0.20) 0%, transparent 60%)',
        }} />

        {/* Cosmic nebula glow: top-1/4 center, w-[600px] h-[400px], purple-600/8
            top = 630×0.25 − 400×0.5 = 157.5 − 200 = −43
            left = 1200×0.5 − 600×0.5 = 300 */}
        <div style={{
          position: 'absolute', top: -43, left: 300, width: 600, height: 400,
          background: 'radial-gradient(ellipse at center, rgba(147,51,234,0.12) 0%, transparent 70%)',
        }} />

        {/* Star grid: rgba(230,230,250,.8) 1px dots every 48px, opacity-[0.04] */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'radial-gradient(circle, rgba(230,230,250,0.8) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          opacity: 0.04,
        }} />

        {/* ── Content ────────────────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          fontFamily: "'Nunito Sans', Nunito, 'Arial Rounded MT Bold', sans-serif",
        }}>
          {/* Icon container: 260×260, rounded-2xl (16/64 × 260 = 65px)
              Icon is ~260px wide, matching the rendered width of the app name */}
          <div style={{
            width: 260,
            height: 260,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(147,51,234,0.20)',
            borderWidth: 2,
            borderStyle: 'solid',
            borderColor: 'rgba(168,85,247,0.30)',
            borderRadius: 65,
            marginBottom: 25,
          }}>
            {/* BookOpen: 163×163 (62.6% of container — matches brand asset ratio) */}
            <svg
              width={163}
              height={163}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#c084fc"
              strokeWidth={1.67}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </div>

          {/* text-5xl font-extrabold text-white tracking-tight */}
          <span style={{
            fontSize: nameFontSize,
            fontWeight: 800,
            color: '#fafafa',
            letterSpacing: nameLetterSpacing,
            lineHeight: 1,
            marginBottom: 16,
          }}>
            {t.app.name}
          </span>

        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
