import type { Metadata } from 'next';
import { Nunito_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { t, locale } from '@/lib/i18n';
import { Analytics } from '@vercel/analytics/next';

// Nunito Sans — closest freely available match to FreeSans (humanist sans-serif).
// Used for both headings (800 weight) and body text (400/600 weight).
const nunitoSans = Nunito_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL!),
  title: t.metadata.title,
  description: t.metadata.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={locale} className={`dark ${nunitoSans.variable} ${geistMono.variable}`}>
      <body className="antialiased bg-zinc-950">
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
