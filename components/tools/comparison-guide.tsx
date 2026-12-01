import Link from 'next/link';
import { Cpu, GitCompareArrows, MonitorCog, TriangleAlert } from 'lucide-react';
import type { Locale } from '@/i18n-config';
import { getLocalizedPath } from '@/lib/path-translations';
import { getToolPath } from '@/lib/pc-tools';

type Pair = { first: string; second: string; label: string };

const GPU_PAIRS: Pair[] = [
  { first: 'rtx-5060', second: 'rx-9060-xt-8gb', label: 'RTX 5060 vs RX 9060 XT 8GB' },
  { first: 'rtx-5060-Ti', second: 'rx-9060-XT-16gb', label: 'RTX 5060 Ti vs RX 9060 XT 16GB' },
  { first: 'rtx-5070', second: 'rx-9070', label: 'RTX 5070 vs RX 9070' },
  { first: 'rtx-5070-Ti', second: 'rx-9070-XT', label: 'RTX 5070 Ti vs RX 9070 XT' },
  { first: 'rtx-4060', second: 'rtx-5060', label: 'RTX 4060 vs RTX 5060' },
  { first: 'rtx-3060', second: 'rtx-5060-Ti', label: 'RTX 3060 vs RTX 5060 Ti' },
];

const CPU_PAIRS: Pair[] = [
  { first: 'ryzen-7-7800x3d', second: 'ryzen-7-9800x3d', label: 'Ryzen 7 7800X3D vs 9800X3D' },
  { first: 'i5-14600K', second: 'ryzen-5-9600X', label: 'Core i5-14600K vs Ryzen 5 9600X' },
  { first: 'i5-13600K', second: 'ryzen-5-7600X', label: 'Core i5-13600K vs Ryzen 5 7600X' },
  { first: 'ryzen-5-5600X', second: 'ryzen-7-5700x3d', label: 'Ryzen 5 5600X vs Ryzen 7 5700X3D' },
  { first: 'i7-14700K', second: 'ryzen-7-7800x3d', label: 'Core i7-14700K vs Ryzen 7 7800X3D' },
];

const pairHref = (type: 'cpu' | 'gpu', pair: Pair) =>
  `#${new URLSearchParams({ type, first: pair.first, second: pair.second }).toString()}`;

const inlineLink = 'font-medium text-primary underline-offset-4 hover:underline';

/** English buying guide shown under the comparison tool. */
export function ComparisonGuide({ lang }: { lang: Locale }) {
  if (lang !== 'en') return null;

  return (
    <section aria-labelledby="comparison-guide-title" className="space-y-6 rounded-2xl border bg-card p-6 md:p-8">
      <header className="max-w-4xl space-y-3">
        <h2 id="comparison-guide-title" className="text-3xl font-semibold">How to compare two GPUs or CPUs</h2>
        <p className="leading-7 text-muted-foreground">
          A side-by-side comparison is most useful when both parts would fill the same slot in your PC for a similar budget.
          The first part you pick is the baseline, so every percentage shows how much the second one gains or loses against it.
          Here is what to look at, and what the numbers cannot tell you.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border bg-muted/30 p-5">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <MonitorCog className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            Comparing graphics cards
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              <strong className="text-foreground">Relative score:</strong> the quickest read on how the two cards are positioned.
              A gap under about 10% is hard to notice while playing; bigger gaps matter most at 1440p and 4K, where the GPU does most of the work.
            </li>
            <li>
              <strong className="text-foreground">VRAM:</strong> 8 GB still works at 1080p with sensible texture settings, while 12–16 GB leaves more headroom at 1440p and in newer games.
              Our guide on <Link href="/en/blog/how-much-vram-do-you-need-for-gaming" className={inlineLink}>how much VRAM you need for gaming</Link> breaks this down by resolution.
            </li>
            <li>
              <strong className="text-foreground">Board power:</strong> a hungrier card can need a bigger power supply and extra connectors,
              so run the new card through the <Link href={getLocalizedPath(lang, 'psu-calculator')} className={inlineLink}>PSU calculator</Link> before you buy.
            </li>
            <li>
              <strong className="text-foreground">Features:</strong> upscaling, frame generation, ray-tracing speed and driver support differ between NVIDIA, AMD and Intel, so check them for the games you actually play.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border bg-muted/30 p-5">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Cpu className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            Comparing processors
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              <strong className="text-foreground">Cores and threads:</strong> six fast cores handle most games; eight or more help when you stream, run background apps or do creative work.
            </li>
            <li>
              <strong className="text-foreground">Cache:</strong> AMD X3D chips such as the Ryzen 7 9800X3D carry extra L3 cache, which often lifts gaming frame rates more than a higher clock speed does.
            </li>
            <li>
              <strong className="text-foreground">Socket:</strong> when the sockets differ, the upgrade also needs a new motherboard and possibly new RAM, so add both to the cost.
              The <Link href={getToolPath(lang, 'cpu-upgrade-calculator')} className={inlineLink}>CPU upgrade calculator</Link> flags when a platform change is likely and estimates how much of the gain your graphics card lets you use.
            </li>
            <li>
              <strong className="text-foreground">Power:</strong> listed TDP is a guide to cooling needs, not the power draw of the whole system.
            </li>
          </ul>
        </section>
      </div>

      <section aria-labelledby="popular-comparisons-title" className="space-y-4">
        <h3 id="popular-comparisons-title" className="flex items-center gap-2 text-xl font-semibold">
          <GitCompareArrows className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          Popular comparisons
        </h3>
        <p className="text-sm leading-6 text-muted-foreground">Open any of these pairs in the tool above, then swap or change either part.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h4 className="text-sm font-semibold">Graphics cards</h4>
            <ul className="mt-2 space-y-1.5 text-sm">
              {GPU_PAIRS.map((pair) => (
                <li key={pair.label}><a href={pairHref('gpu', pair)} className={inlineLink}>{pair.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Processors</h4>
            <ul className="mt-2 space-y-1.5 text-sm">
              {CPU_PAIRS.map((pair) => (
                <li key={pair.label}><a href={pairHref('cpu', pair)} className={inlineLink}>{pair.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-900 dark:bg-amber-950/20">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <TriangleAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
          A faster part only helps if the rest of the PC keeps up
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Putting a much faster graphics card next to an older processor can leave part of the gain unused.
          Check the pairing with the <Link href={getLocalizedPath(lang, '')} className={inlineLink}>bottleneck calculator</Link> to see which side limits your frame rate,
          then estimate real numbers for a specific game and resolution in the <Link href={getLocalizedPath(lang, 'fps-calculator')} className={inlineLink}>FPS calculator</Link>.
          If you are replacing a card, the <Link href={getToolPath(lang, 'gpu-upgrade-calculator')} className={inlineLink}>GPU upgrade calculator</Link> shows how much of the score gap your current CPU can actually use.
        </p>
      </div>
    </section>
  );
}
