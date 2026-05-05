import { marked } from 'marked';
import { notFound } from 'next/navigation';
import fs from 'fs';
import path from 'path';
import { BookOpen } from 'lucide-react';
import { t } from '@/lib/i18n';
import Link from 'next/link';
import { auth } from '@/auth';

const DOC_MAP: Record<string, string> = {
  'privacy-policy': 'privacy_policy.md',
  'terms-of-service': 'terms_of_service.md',
};

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const [{ doc }, session] = await Promise.all([params, auth()]);
  const filename = DOC_MAP[doc];
  if (!filename) notFound();
  const homeHref = session ? '/dashboard' : '/';

  const filePath = path.join(process.cwd(), 'legal', filename);
  const markdown = fs.readFileSync(filePath, 'utf-8');
  const html = await marked(markdown);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="h-14 border-b border-white/10 bg-background/80 backdrop-blur-sm flex items-center px-4 lg:px-6 sticky top-0 z-30">
        <Link href={homeHref} className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-400" />
          <span className="text-2xl font-extrabold text-white tracking-tight">{t.app.name}</span>
        </Link>
      </header>
      <main className="flex-1">
        <article className="prose max-w-3xl mx-auto px-4 py-10 lg:px-8 lg:py-14">
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </main>
    </div>
  );
}
