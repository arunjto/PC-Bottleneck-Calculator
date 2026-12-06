import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Calculator, Cable, Gauge, Zap } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';
import { CalculatorMaintainer } from '@/components/content/calculator-maintainer';
import { formatPsuUpdatedDate } from '@/lib/psu-page-phase-five';
import indexingPolicy from '@/lib/indexing-policy.json';
import {
  getPsuCalculatorHref,
  getPsuGpuPage,
  getPsuGpuPageData,
  getPsuGpuPagePath,
  PSU_GPU_PAGES,
  PSU_GPU_PAGES_UPDATED,
  type PsuGpuPageData,
} from '@/lib/psu-gpu-pages';
import type { CurrentPsuVerdict } from '@/lib/psu-model';
import {
  createBreadcrumbSchema,
  createFaqSchema,
  createSchemaGraph,
  createWebPageSchema,
  SITE_URL,
} from '@/lib/structured-data';

type PageParams = { lang: string; gpu: string };

export const dynamicParams = false;

/** English only for now: the copy, notes and FAQs are written in English. */
export function generateStaticParams() {
  const slugs = PSU_GPU_PAGES.map((page) => page.slug);
  // The sitemap reads its list from indexing-policy.json; keep both in step.
  if (slugs.join(',') !== indexingPolicy.psuGpuPageSlugs.join(',')) {
    throw new Error('lib/indexing-policy.json psuGpuPageSlugs does not match PSU_GPU_PAGES');
  }
  return slugs.map((gpu) => ({ lang: 'en', gpu }));
}

function shortCpuName(name: string) {
  return name.replace(/^(AMD|Intel)\s+/, '');
}

/** "an 850W" but "a 650W": 8xx and 11xx/18xx are read with a vowel sound. */
function withArticle(watts: number) {
  return /^(8|11|18)/.test(String(watts)) ? `an ${watts}W` : `a ${watts}W`;
}

function getTitle(data: PsuGpuPageData) {
  return `${data.entry.shortName} PSU Requirements: What Wattage Do You Need?`;
}

function getDescription(data: PsuGpuPageData) {
  const maker = data.vendor ? ` ${data.vendor.maker} lists ${data.vendor.watts}W.` : '';
  const sizes = data.gamingWattage === data.highPowerWattage
    ? `${data.gamingWattage}W with a Ryzen 7 9800X3D or a Core i9-14900K.`
    : `${data.gamingWattage}W with a Ryzen 7 9800X3D, ${data.highPowerWattage}W with a Core i9-14900K.`;
  return `${data.entry.shortName} PSU size: ${sizes}${maker} PSU by CPU, is your PSU enough, connectors and spikes.`;
}

const VERDICT: Record<CurrentPsuVerdict, { label: string; className: string }> = {
  enough: { label: 'Enough', className: 'text-emerald-700 dark:text-emerald-300' },
  tight: { label: 'Tight', className: 'text-amber-700 dark:text-amber-300' },
  upgrade: { label: 'Not recommended', className: 'text-orange-700 dark:text-orange-300' },
  'too-small': { label: 'Too small', className: 'text-red-700 dark:text-red-300' },
};

function getFaqs(data: PsuGpuPageData) {
  const { entry, vendor, gamingCpu, gamingWattage, highPowerWattage, spikePeak, gamingLoad, checkRows } = data;
  const name = entry.shortName;
  const makerSentence = vendor
    ? ` ${vendor.maker} lists ${vendor.watts}W on its spec page for this card, and our recommendation never goes below that.`
    : ' AMD’s own PSU figure is not in our data, so check the exact board-partner card as well.';
  const smaller = [...checkRows].reverse().find((row) => row.wattage < gamingWattage);
  const faqs = [
    {
      q: `What PSU do I need for the ${name}?`,
      a: gamingWattage === highPowerWattage
        ? `${withArticle(gamingWattage).replace(/^a/, 'A')} power supply, with a ${shortCpuName(gamingCpu.name)} or with a high-power CPU such as the Core i9-14900K.${makerSentence}`
        : `${withArticle(gamingWattage).replace(/^a/, 'A')} power supply with a ${shortCpuName(gamingCpu.name)}, or ${highPowerWattage}W with a high-power CPU such as the Core i9-14900K.${makerSentence}`,
    },
  ];
  if (smaller) {
    const verdict = smaller.gaming === 'tight'
      ? `it covers the estimated load of about ${gamingLoad}W, but with less headroom than we recommend. It can work with a stock card and a quality ATX 3.x unit; buy ${gamingWattage}W if you are choosing a new one.`
      : smaller.gaming === 'enough'
        ? 'it is enough for this build.'
        : `it is too close to the estimated load of about ${gamingLoad}W. Buy at least ${gamingWattage}W.`;
    faqs.push({
      q: `Is ${smaller.wattage}W enough for the ${name}?`,
      a: `With a ${shortCpuName(gamingCpu.name)}, ${verdict}`,
    });
  }
  faqs.push({
    q: `What power connector does the ${name} need?`,
    a: entry.connector
      ? `${vendor?.maker ?? 'The maker'} lists “${entry.connector}” on its spec page.${entry.partnerConnectorNote ? ` It also notes: “${entry.partnerConnectorNote}”` : ''} Board-partner cards can differ, so check the manual of the exact model.`
      : 'It depends on the board-partner card. Check the manual of the exact model for the number of 8-pin plugs or a 12V-2x6 connector.',
  });
  faqs.push({
    q: `How big are the ${name}’s power spikes?`,
    a: `For a few microseconds the whole system can draw around ${spikePeak}W, well above the steady load of about ${gamingLoad}W. You do not need a PSU rated for that figure: an ATX 3.x unit of the recommended size is tested to handle these spikes, while an older ATX 2.x unit is not.`,
  });
  return faqs;
}

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { lang, gpu } = await params;
  const entry = getPsuGpuPage(gpu);
  if (lang !== 'en' || !entry) return {};

  const data = getPsuGpuPageData(entry);
  const title = getTitle(data);
  const description = getDescription(data);
  const pageUrl = `${SITE_URL}${getPsuGpuPagePath(entry.slug)}`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl, languages: { en: pageUrl, 'x-default': pageUrl } },
    robots: { index: true, follow: true },
    openGraph: { type: 'article', url: pageUrl, title, description, images: [`${SITE_URL}/og-image.png`] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE_URL}/og-image.png`] },
  };
}

export default async function PsuGpuPage({ params }: { params: Promise<PageParams> }) {
  const { lang, gpu } = await params;
  const entry = getPsuGpuPage(gpu);
  if (lang !== 'en' || !entry) notFound();

  const data = getPsuGpuPageData(entry);
  const { gpu: card, vendor, gamingCpu, highPowerCpu, cpuRows, checkRows, compare } = data;
  const name = entry.shortName;
  const title = getTitle(data);
  const faqs = getFaqs(data);
  const pageUrl = `${SITE_URL}${getPsuGpuPagePath(entry.slug)}`;
  const calculatorUrl = `${SITE_URL}/en/psu-calculator`;

  const schema = createSchemaGraph([
    createWebPageSchema({
      pageUrl,
      name: title,
      description: getDescription(data),
      lang: 'en',
      image: `${SITE_URL}/og-image.png`,
      type: 'TechArticle',
      hasPartId: `${pageUrl}#faq`,
    }),
    createBreadcrumbSchema(pageUrl, [
      { name: 'Home', url: `${SITE_URL}/en` },
      { name: 'PSU Calculator', url: calculatorUrl },
      { name: `${name} PSU requirements`, url: pageUrl },
    ]),
    createFaqSchema(pageUrl, faqs),
  ]);

  const raisedRows = cpuRows.filter((row) => row.raisedByMaker).length;

  return (
    <div className="px-4 py-8">
      <JsonLd data={schema} />
      <div className="mx-auto max-w-4xl space-y-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/en" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/en/psu-calculator" className="hover:underline">PSU Calculator</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{name}</span>
        </nav>

        <header className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            {name} PSU Requirements: What Wattage Do You Need?
          </h1>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-300">Quick answer</p>
            <p className="mt-2 text-lg leading-8">
              Buy {withArticle(data.gamingWattage).split(' ')[0]} <strong>{data.gamingWattage}W</strong> power supply for the {name}
              {data.gamingWattage === data.highPowerWattage ? (
                <>, whether you pair it with a gaming CPU such as the {shortCpuName(gamingCpu.name)} or a high-power CPU such as the{' '}
                  {shortCpuName(highPowerCpu.name)}.</>
              ) : (
                <> with a gaming CPU such as the {shortCpuName(gamingCpu.name)}, or <strong>{data.highPowerWattage}W</strong> with a
                  high-power CPU such as the {shortCpuName(highPowerCpu.name)}.</>
              )}
              {vendor ? (
                <> {vendor.maker} lists{' '}
                  <a href={vendor.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    {vendor.watts}W
                  </a>{' '}
                  on its spec page, and these sizes never go below it.</>
              ) : (
                <> AMD&apos;s own PSU figure is not in our data, so also check the exact board-partner card.</>
              )}
            </p>
            <Link
              href={getPsuCalculatorHref(gamingCpu.id, card.id)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Check your exact build in the PSU calculator
            </Link>
          </div>
        </header>

        <section aria-labelledby="gpu-power-facts" className="grid gap-4 sm:grid-cols-3">
          <h2 id="gpu-power-facts" className="sr-only">{name} power facts</h2>
          <div className="rounded-xl border bg-card p-5">
            <Gauge className="mb-2 h-5 w-5 text-blue-600" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Board power</p>
            <p className="text-2xl font-bold">{card.tdp}W</p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <Zap className="mb-2 h-5 w-5 text-amber-600" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Short spike estimate (system)</p>
            <p className="text-2xl font-bold">~{data.spikePeak}W</p>
            <p className="mt-1 text-xs text-muted-foreground">With a {shortCpuName(gamingCpu.name)}, steady load ~{data.gamingLoad}W</p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <Cable className="mb-2 h-5 w-5 text-violet-600" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Power connector</p>
            {entry.connector ? (
              <p className="mt-1 text-sm font-semibold leading-6">{entry.connector}</p>
            ) : (
              <p className="mt-1 text-sm font-semibold leading-6">Depends on the board-partner card</p>
            )}
            {entry.partnerConnectorNote ? <p className="mt-1 text-xs text-muted-foreground">{entry.partnerConnectorNote}</p> : null}
            {entry.connector && vendor ? (
              <p className="mt-1 text-xs text-muted-foreground">
                From{' '}
                <a href={vendor.source} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {vendor.maker}&apos;s spec page
                </a>
              </p>
            ) : null}
          </div>
        </section>

        <section aria-labelledby="psu-by-cpu" className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <h2 id="psu-by-cpu" className="text-2xl font-bold tracking-tight">{name} PSU size by CPU</h2>
          <p className="leading-7 text-muted-foreground">
            The CPU changes the answer more than most people expect. Each row uses the CPU&apos;s maximum power limit, the
            {' '}{name}&apos;s {card.tdp}W board power, the calculator&apos;s default parts (two RAM sticks, one NVMe drive, three
            fans and an air cooler) and 20% headroom, rounded up to a common PSU size.
            {raisedRows > 0 && vendor
              ? ` Sizes marked * were raised to ${vendor.maker}’s ${vendor.watts}W figure.`
              : null}
          </p>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">CPU</th>
                  <th scope="col" className="px-4 py-3 font-semibold">CPU max power</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estimated load</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Recommended PSU</th>
                  <th scope="col" className="px-4 py-3 font-semibold"><span className="sr-only">Calculator</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {cpuRows.map((row) => (
                  <tr key={row.cpu.id} className="hover:bg-muted/30">
                    <th scope="row" className="px-4 py-3 font-semibold">{shortCpuName(row.cpu.name)}</th>
                    <td className="px-4 py-3 text-muted-foreground">{row.cpuPower}W</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.estimatedLoad}W</td>
                    <td className="px-4 py-3 text-base font-bold text-emerald-700 dark:text-emerald-300">
                      {row.planningWattage}W{row.raisedByMaker ? '*' : ''}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={row.href} className="inline-flex items-center gap-1 text-primary hover:underline">
                        Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="psu-enough" className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <h2 id="psu-enough" className="text-2xl font-bold tracking-tight">Is my power supply enough for the {name}?</h2>
          <p className="leading-7 text-muted-foreground">
            Find the wattage on your power supply&apos;s label. &quot;Tight&quot; means it covers the estimated load with
            about 10% to spare, which can work for a stock card on a good ATX 3.x unit but leaves little room for spikes,
            upgrades or an ageing PSU. &quot;Not recommended&quot; means it is above the estimated load but with less than 10% to spare.
          </p>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Your PSU</th>
                  <th scope="col" className="px-4 py-3 font-semibold">With a {shortCpuName(gamingCpu.name)}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">With a {shortCpuName(highPowerCpu.name)}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {checkRows.map((row) => (
                  <tr key={row.wattage}>
                    <th scope="row" className="px-4 py-3 font-semibold">{row.wattage}W</th>
                    <td className={`px-4 py-3 font-semibold ${VERDICT[row.gaming].className}`}>{VERDICT[row.gaming].label}</td>
                    <td className={`px-4 py-3 font-semibold ${VERDICT[row.highPower].className}`}>{VERDICT[row.highPower].label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Shutdowns or reboots in games are a common sign that a power supply is too small or failing. For a different CPU
            or extra drives and fans, enter your current PSU in the{' '}
            <Link href={getPsuCalculatorHref(gamingCpu.id, card.id)} className="font-medium text-primary hover:underline">PSU calculator</Link>,
            {' '}which checks it against your exact build.
          </p>
        </section>

        <section aria-labelledby="gpu-notes" className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <h2 id="gpu-notes" className="text-2xl font-bold tracking-tight">What to check before you buy</h2>
          {entry.notes.map((note) => (
            <p key={note} className="leading-7 text-muted-foreground">{note}</p>
          ))}
          <p className="leading-7 text-muted-foreground">
            Comparing cards? With the same {shortCpuName(gamingCpu.name)}, the{' '}
            {compare.map((item, index) => (
              <span key={item.entry.slug}>
                <Link href={getPsuGpuPagePath(item.entry.slug)} className="font-medium text-primary hover:underline">
                  {item.entry.shortName}
                </Link>{' '}
                needs {item.wattage}W
                {index < compare.length - 2 ? ', the ' : index === compare.length - 2 ? ' and the ' : '.'}
              </span>
            ))}{' '}
            The{' '}
            <Link href="/en/blog/how-much-psu-wattage-do-i-need" className="font-medium text-primary hover:underline">
              PSU wattage guide
            </Link>{' '}
            explains headroom and connectors step by step, and the{' '}
            <Link href="/en/methodology" className="font-medium text-primary hover:underline">methodology page</Link>{' '}
            lists every allowance behind these numbers.
          </p>
        </section>

        <section aria-labelledby="gpu-faq" className="space-y-4">
          <h2 id="gpu-faq" className="text-2xl font-bold tracking-tight">{name} PSU FAQ</h2>
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-xl border bg-card px-6 py-4" open>
              <summary className="cursor-pointer font-semibold">{faq.q}</summary>
              <p className="mt-3 leading-7 text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </section>

        <CalculatorMaintainer lang="en" />
        <p className="text-xs text-muted-foreground">
          Last checked {formatPsuUpdatedDate('en', PSU_GPU_PAGES_UPDATED)}. These are planning estimates, not measurements of a
          specific card.
        </p>
      </div>
    </div>
  );
}
