import Link from 'next/link';
import { ArrowRight, Wrench } from 'lucide-react';
import type { Locale } from '@/i18n-config';
import { getLocalizedPath } from '@/lib/path-translations';
import { TOOL_SLUGS, getToolContent, getToolPath } from '@/lib/pc-tools';
import { getToolsPageCopy } from '@/lib/tools-page-i18n';

const COPY: Record<Locale, { title: string; intro: string }> = {
  en: { title: 'More free PC planning tools', intro: 'Each tool answers one focused question about upgrades, FPS, memory or storage.' },
  it: { title: 'Altri strumenti gratuiti per pianificare il PC', intro: 'Ogni strumento risponde a una domanda precisa su upgrade, FPS, memoria o archiviazione.' },
  fr: { title: 'Autres outils gratuits pour planifier votre PC', intro: 'Chaque outil répond à une question précise sur les mises à niveau, les FPS, la mémoire ou le stockage.' },
  de: { title: 'Weitere kostenlose PC-Planungstools', intro: 'Jedes Tool beantwortet eine konkrete Frage zu Upgrades, FPS, Arbeitsspeicher oder Speicherplatz.' },
  es: { title: 'Más herramientas gratis para planificar tu PC', intro: 'Cada herramienta responde a una pregunta concreta sobre mejoras, FPS, memoria o almacenamiento.' },
  ru: { title: 'Другие бесплатные инструменты для планирования ПК', intro: 'Каждый инструмент отвечает на один конкретный вопрос об апгрейде, FPS, памяти или накопителе.' },
};

/** Compact crawlable list of every tool, for strong hub pages (homepage, FPS calculator). */
export function ToolDirectoryLinks({ lang }: { lang: Locale }) {
  const copy = COPY[lang] ?? COPY.en;
  const toolsCopy = getToolsPageCopy(lang);
  return (
    <section aria-labelledby="tool-directory-title" className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
      <h2 id="tool-directory-title" className="flex items-center gap-2 text-xl font-bold tracking-tight md:text-2xl">
        <Wrench className="h-5 w-5 text-primary" aria-hidden="true" />
        {copy.title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.intro}</p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {TOOL_SLUGS.map((slug) => (
          <li key={slug}>
            <Link
              href={getToolPath(lang, slug)}
              prefetch={false}
              className="block rounded-lg border bg-background px-3 py-2.5 text-sm font-medium transition hover:border-primary/50 hover:text-primary"
            >
              {getToolContent(slug, lang).title}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={getLocalizedPath(lang, 'tools')}
        prefetch={false}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        {toolsCopy.viewAllTools}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
