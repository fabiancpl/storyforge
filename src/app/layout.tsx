import type { Metadata } from 'next';
import { Nunito_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppStoreProvider } from '@/lib/mock-store';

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
  title: 'Storyforge — One chapter a day',
  description: 'An AI-powered choose-your-adventure story app with daily chapters.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${nunitoSans.variable} ${geistMono.variable}`}>
      <body className="antialiased bg-zinc-950">
        <AppStoreProvider>{children}</AppStoreProvider>
      </body>
    </html>
  );
}
