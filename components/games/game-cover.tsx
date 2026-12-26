import Link from 'next/link';
import { Blocks, Crosshair, Gamepad2, Plane, Sparkles, Tent, type LucideIcon } from 'lucide-react';
import type { Locale } from '@/i18n-config';
import { getArtworkNote, getGameCover, USES_IGDB_COVERS } from '@/lib/game-covers';
import { getLocalizedPath } from '@/lib/path-translations';

const CARD_STYLES: Record<string, { icon: LucideIcon; gradients: string[] }> = {
  AAA: { icon: Gamepad2, gradients: ['from-indigo-600 to-slate-900', 'from-violet-600 to-slate-900', 'from-blue-600 to-slate-900'] },
  Esports: { icon: Crosshair, gradients: ['from-rose-600 to-slate-900', 'from-red-600 to-slate-900'] },
  Survival: { icon: Tent, gradients: ['from-emerald-700 to-slate-900', 'from-teal-700 to-slate-900'] },
  Simulation: { icon: Plane, gradients: ['from-sky-600 to-slate-900', 'from-cyan-700 to-slate-900'] },
  Sandbox: { icon: Blocks, gradients: ['from-amber-600 to-slate-900', 'from-orange-600 to-slate-900'] },
  Indie: { icon: Sparkles, gradients: ['from-fuchsia-600 to-slate-900', 'from-pink-600 to-slate-900'] },
};

function pickGradient(id: string, gradients: string[]) {
  let sum = 0;
  for (let index = 0; index < id.length; index += 1) sum += id.charCodeAt(index);
  return gradients[sum % gradients.length];
}

/**
 * 3:4 cover beside a visible game title, so both variants are decorative. The generated card draws
 * the name through CSS content: it adds no duplicate text to the page HTML.
 */
export function GameCover({ id, name, category = 'AAA', className = 'w-20 sm:w-24' }: {
  id: string;
  name: string;
  category?: string;
  className?: string;
}) {
  const frame = `relative aspect-[3/4] shrink-0 self-start overflow-hidden rounded-lg shadow-sm ring-1 ring-black/10 dark:ring-white/10 ${className}`;
  const cover = getGameCover(id);

  if (cover) {
    return (
      <div className={`${frame} bg-muted`}>
        {/* Static export serves files as they are; the WebP is already sized for this slot. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.src} alt="" title={cover.credit} width={300} height={400} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
    );
  }

  const style = CARD_STYLES[category] ?? CARD_STYLES.AAA;
  const Icon = style.icon;
  return (
    <div aria-hidden="true" className={`${frame} flex flex-col justify-between bg-gradient-to-br p-2 text-white ${pickGradient(id, style.gradients)}`}>
      <Icon className="absolute -right-3 -top-3 h-14 w-14 opacity-[0.12]" />
      <Icon className="h-4 w-4 opacity-90" />
      <span
        data-name={name}
        className="line-clamp-5 break-words text-[11px] font-bold leading-tight before:content-[attr(data-name)]"
      />
    </div>
  );
}

export function GameArtworkNote({ lang }: { lang: Locale }) {
  const note = getArtworkNote(lang);
  return (
    <p className="text-xs leading-5 text-muted-foreground">
      {USES_IGDB_COVERS && (
        <>
          {note.igdb}{' '}
          <a href="https://www.igdb.com" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2 hover:text-foreground">IGDB.com</a>.{' '}
        </>
      )}
      {note.text}{' '}
      <Link href={getLocalizedPath(lang, 'contact')} prefetch={false} className="font-medium underline underline-offset-2 hover:text-foreground">{note.contact}</Link>
    </p>
  );
}
