import { en, type Translations } from './locales/en';
import { es } from './locales/es';

const locales: Record<string, Translations> = { en, es };

// NEXT_PUBLIC_ prefix makes this available in both server and client code.
// The value is inlined at build time by Next.js, so locale is fixed per deployment.
const raw = process.env.NEXT_PUBLIC_APP_LOCALE ?? 'en';
export const locale = raw in locales ? raw : 'en';

export const t: Translations = locales[locale] ?? en;
