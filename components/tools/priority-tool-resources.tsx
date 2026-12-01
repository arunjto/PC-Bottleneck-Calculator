import Link from 'next/link';
import { ArrowRight, BookOpen, CircleHelp } from 'lucide-react';
import type { Locale } from '@/i18n-config';
import { getPostBySlug } from '@/lib/blog';
import { getLocalizedBlogSlug } from '@/lib/blog-slug-translations';
import type { ToolContent, ToolSlug } from '@/lib/pc-tools';

type Faq = { q: string; a: string };

const GUIDE_SLUGS: Record<ToolSlug, readonly string[]> = {
  'gpu-upgrade-calculator': [
    'best-gpu-for-gaming-2026',
    'how-much-vram-do-you-need-for-gaming',
    'cpu-vs-gpu-bottleneck-explained',
  ],
  'cpu-upgrade-calculator': [
    'cpu-vs-gpu-bottleneck-explained',
    'how-to-check-pc-bottleneck',
    'how-to-estimate-gaming-fps',
  ],
  'component-comparison': [
    'cpu-vs-gpu-bottleneck-explained',
    'how-to-check-pc-bottleneck',
    'best-gpu-for-gaming-2026',
  ],
  'what-games-can-my-pc-run': [
    'how-to-estimate-gaming-fps',
    'how-to-check-fps-on-pc',
    'how-to-check-pc-bottleneck',
  ],
  'vram-calculator': [
    'how-much-vram-do-you-need-for-gaming',
    'best-gpu-for-gaming-2026',
    'how-to-estimate-gaming-fps',
  ],
  'gaming-ram-calculator': [
    'how-to-check-pc-bottleneck',
    'how-to-estimate-gaming-fps',
  ],
  'frame-time-calculator': [
    'how-to-check-fps-on-pc',
    'how-to-estimate-gaming-fps',
  ],
  'fps-refresh-rate-calculator': [
    'how-to-check-fps-on-pc',
    'how-to-estimate-gaming-fps',
  ],
  'pc-upgrade-priority-calculator': [
    'how-to-check-pc-bottleneck',
    'cpu-vs-gpu-bottleneck-explained',
    'how-much-psu-wattage-do-i-need',
  ],
  'resolution-scaling-calculator': [
    'how-to-estimate-gaming-fps',
    'how-to-check-fps-on-pc',
    'best-gpu-for-gaming-2026',
  ],
  'game-settings-optimizer': [
    'how-to-estimate-gaming-fps',
    'best-gpu-for-gaming-2026',
    'how-much-vram-do-you-need-for-gaming',
  ],
  'ssd-upgrade-calculator': [
    'how-to-check-fps-on-pc',
    'how-to-check-pc-bottleneck',
  ],
};

const COPY: Record<Locale, {
  faqTitle: string;
  faqIntro: string;
  benchmarkQuestion: (title: string) => string;
  methodQuestion: (title: string) => string;
  verifyQuestion: string;
  guidesTitle: string;
  guidesIntro: string;
  openGuide: string;
}> = {
  en: {
    faqTitle: 'Frequently asked questions',
    faqIntro: 'Quick answers about this tool’s calculation, evidence and practical limits.',
    benchmarkQuestion: title => `Is the ${title} result a measured benchmark?`,
    methodQuestion: title => `How does the ${title} calculate its result?`,
    verifyQuestion: 'What should I verify before acting on the result?',
    guidesTitle: 'Related PC planning guides',
    guidesIntro: 'Use these editorial guides to add testing context before changing hardware.',
    openGuide: 'Read guide',
  },
  de: {
    faqTitle: 'Häufige Fragen',
    faqIntro: 'Kurze Antworten zu Berechnung, Aussagekraft und praktischen Grenzen dieses Tools.',
    benchmarkQuestion: title => `Ist das Ergebnis von „${title}“ ein gemessener Benchmark?`,
    methodQuestion: title => `Wie berechnet „${title}“ das Ergebnis?`,
    verifyQuestion: 'Was sollte ich prüfen, bevor ich nach dem Ergebnis handle?',
    guidesTitle: 'Passende Leitfäden zur PC-Planung',
    guidesIntro: 'Diese redaktionellen Leitfäden liefern Testkontext vor einer Hardwareänderung.',
    openGuide: 'Leitfaden lesen',
  },
  fr: {
    faqTitle: 'Questions fréquentes',
    faqIntro: 'Réponses rapides sur le calcul, la portée et les limites pratiques de cet outil.',
    benchmarkQuestion: title => `Le résultat de « ${title} » est-il un benchmark mesuré ?`,
    methodQuestion: title => `Comment « ${title} » calcule-t-il son résultat ?`,
    verifyQuestion: 'Que faut-il vérifier avant d’agir selon le résultat ?',
    guidesTitle: 'Guides associés pour planifier le PC',
    guidesIntro: 'Ajoutez le contexte de test de ces guides avant de modifier le matériel.',
    openGuide: 'Lire le guide',
  },
  it: {
    faqTitle: 'Domande frequenti',
    faqIntro: 'Risposte rapide su calcolo, significato e limiti pratici di questo strumento.',
    benchmarkQuestion: title => `Il risultato di “${title}” è un benchmark misurato?`,
    methodQuestion: title => `Come calcola il risultato “${title}”?`,
    verifyQuestion: 'Cosa devo verificare prima di agire in base al risultato?',
    guidesTitle: 'Guide correlate per pianificare il PC',
    guidesIntro: 'Usa queste guide editoriali per aggiungere contesto di test prima di cambiare hardware.',
    openGuide: 'Leggi la guida',
  },
  es: {
    faqTitle: 'Preguntas frecuentes',
    faqIntro: 'Respuestas rápidas sobre el cálculo, el alcance y los límites prácticos de esta herramienta.',
    benchmarkQuestion: title => `¿El resultado de “${title}” es un benchmark medido?`,
    methodQuestion: title => `¿Cómo calcula su resultado “${title}”?`,
    verifyQuestion: '¿Qué debo verificar antes de actuar según el resultado?',
    guidesTitle: 'Guías relacionadas para planificar el PC',
    guidesIntro: 'Añade contexto de pruebas con estas guías antes de cambiar el hardware.',
    openGuide: 'Leer la guía',
  },
  ru: {
    faqTitle: 'Частые вопросы',
    faqIntro: 'Краткие ответы о расчёте, значении и практических ограничениях инструмента.',
    benchmarkQuestion: title => `Результат «${title}» — это измеренный тест?`,
    methodQuestion: title => `Как «${title}» рассчитывает результат?`,
    verifyQuestion: 'Что проверить перед решением по результату?',
    guidesTitle: 'Связанные руководства по планированию ПК',
    guidesIntro: 'Используйте эти материалы для проверки контекста перед заменой комплектующих.',
    openGuide: 'Читать руководство',
  },
};

/** Short tool name for FAQ questions when the page title is a full search-style headline. */
const FAQ_TOOL_NAME: Partial<Record<ToolSlug, Partial<Record<Locale, string>>>> = {
  'what-games-can-my-pc-run': { en: 'game compatibility checker', es: 'comprobador de juegos', ru: 'проверка игр' },
  'resolution-scaling-calculator': { en: 'resolution scale calculator' },
  'component-comparison': { en: 'comparison tool' },
};

/** Extra intent-matching questions placed before the generic ones. */
const EXTRA_FAQS: Partial<Record<ToolSlug, Partial<Record<Locale, Faq[]>>>> = {
  'component-comparison': {
    en: [
      {
        q: 'How do I compare two graphics cards?',
        a: 'Choose Compare GPUs, pick the card you have or are considering as the baseline and the alternative second. The result shows the relative score gap, VRAM, clocks and board power, and which card leads in each. Use Swap components to flip the baseline.',
      },
      {
        q: 'Can I compare a CPU with a GPU?',
        a: 'Not directly. Their scores measure different jobs, so the tool only compares a CPU with a CPU or a GPU with a GPU. To check whether a particular processor and graphics card suit each other, use the bottleneck calculator, which shows which part limits frame rate at your resolution.',
      },
      {
        q: 'Does a 20% higher score mean 20% more FPS?',
        a: 'Not exactly. The score is a planning index, not a benchmark result. In GPU-heavy games at 1440p or 4K the FPS gain can come close to the score gap, but at 1080p or with a slower CPU it is often smaller. Estimate a specific game with the FPS calculator and check independent benchmarks.',
      },
      {
        q: 'Can I share a comparison?',
        a: 'Yes. After picking two parts, select Copy comparison link. The link opens the same pair for anyone you send it to.',
      },
    ],
  },
  'resolution-scaling-calculator': {
    en: [
      {
        q: 'How do I calculate resolution scale?',
        a: 'Multiply both the width and the height by the scale percentage. For example, 1920×1080 at 75% renders at 1440×810. Because both sides shrink, the pixel count falls with the square of the scale: 75% scale draws about 56% of the native pixels.',
      },
      {
        q: 'What render resolution do DLSS and FSR use?',
        a: 'The usual presets scale each side to about 67% for Quality, about 58% for Balanced, 50% for Performance and about 33% for Ultra Performance. At 4K output that is roughly 2560×1440, 2230×1250, 1920×1080 and 1280×720. Some games and newer upscaler versions use different ratios, so enter the exact percentage above to check.',
      },
      {
        q: 'Is 67% of 4K the same as 1440p?',
        a: 'Almost. Two-thirds (66.67%) of 3840×2160 is exactly 2560×1440, while a 67% slider renders at 2573×1447. That is why the DLSS and FSR Quality modes at 4K are often described as rendering at 1440p.',
      },
      {
        q: 'Does 50% resolution scale double my FPS?',
        a: 'Usually not. 50% scale renders only a quarter of the pixels, but CPU work, the upscaler pass, memory bandwidth and the game engine do not shrink with it. The real FPS gain is often well below the pixel saving, and close to zero when the CPU is the limit.',
      },
      {
        q: 'What does a resolution scale above 100% do?',
        a: 'It supersamples: the game renders above your screen resolution and scales down for a sharper, less aliased image. 150% at 1080p renders 2880×1620, which is 2.25 times the pixels, so expect a large drop in FPS.',
      },
    ],
  },
  'what-games-can-my-pc-run': {
    en: [
      {
        q: 'How do I check if my PC can run a game?',
        a: 'Pick your CPU, GPU and RAM above, choose a resolution and target FPS, then press Check games for this PC. Every supported game is grouped into strong fit, meets target, may need lower settings or hardware-limited, with an estimated FPS range for each.',
      },
      {
        q: 'Do I need to download anything or scan my PC?',
        a: 'No. The checker runs in your browser and never scans your computer. You choose your parts from the lists, so it also works for a PC you are planning to buy or build.',
      },
      {
        q: 'How do I find my CPU, GPU and RAM?',
        a: 'On Windows, open Task Manager (Ctrl + Shift + Esc) and select the Performance tab: CPU, Memory and GPU each show the model name and capacity. You can also run dxdiag from the Start menu.',
      },
      {
        q: 'Is meeting the minimum requirements enough to run a game?',
        a: 'Minimum requirements usually mean the game starts at low settings, often around 30 FPS at 1080p. This checker estimates FPS against the target you choose, so you can see whether a game is actually playable at the settings you want.',
      },
      {
        q: 'What if the game I want is not in the list?',
        a: 'Compare your hardware with the publisher’s system requirements, or use the FPS calculator with the closest supported game in the same engine or genre. A missing game does not mean your PC cannot run it.',
      },
    ],
    es: [
      {
        q: '¿Cómo saber si mi PC puede correr un juego?',
        a: 'Elige arriba tu CPU, GPU y RAM, la resolución y los FPS objetivo, y pulsa «Comprobar juegos para este PC». Cada juego compatible se agrupa según si encaja muy bien, alcanza el objetivo, puede necesitar ajustes más bajos o está limitado por el hardware, con un rango de FPS estimado.',
      },
      {
        q: '¿Tengo que descargar algo o escanear mi PC?',
        a: 'No. El comprobador funciona en el navegador y nunca escanea tu equipo. Eliges las piezas en las listas, así que también sirve para un PC que piensas comprar o montar.',
      },
      {
        q: '¿Cómo sé qué CPU, GPU y RAM tengo?',
        a: 'En Windows, abre el Administrador de tareas (Ctrl + Mayús + Esc) y entra en la pestaña Rendimiento: CPU, Memoria y GPU muestran el modelo y la capacidad. También puedes ejecutar dxdiag desde el menú Inicio.',
      },
      {
        q: '¿Basta con cumplir los requisitos mínimos para correr un juego?',
        a: 'Los requisitos mínimos suelen significar que el juego arranca con ajustes bajos, a menudo alrededor de 30 FPS en 1080p. Este comprobador estima los FPS frente al objetivo que elijas, para ver si el juego es realmente jugable con los ajustes que quieres.',
      },
      {
        q: '¿Y si el juego que quiero no está en la lista?',
        a: 'Compara tu hardware con los requisitos del editor o usa la calculadora de FPS con el juego compatible más parecido en motor o género. Que un juego no aparezca no significa que tu PC no pueda correrlo.',
      },
    ],
    ru: [
      {
        q: 'Как узнать, потянет ли мой ПК игру?',
        a: 'Выберите выше CPU, GPU и RAM, разрешение и целевой FPS, затем нажмите «Проверить игры для этого ПК». Каждая поддерживаемая игра попадёт в одну из групп — отлично подходит, достигает цели, может потребовать более низких настроек или упирается в железо — с оценкой диапазона FPS.',
      },
      {
        q: 'Нужно ли что-то скачивать или сканировать ПК?',
        a: 'Нет. Проверка работает в браузере и никогда не сканирует компьютер. Вы сами выбираете комплектующие из списков, поэтому так можно проверить и ПК, который вы только планируете купить или собрать.',
      },
      {
        q: 'Как узнать свой процессор, видеокарту и объём RAM?',
        a: 'В Windows откройте Диспетчер задач (Ctrl + Shift + Esc) и перейдите на вкладку «Производительность»: в разделах ЦП, Память и Графический процессор указаны модель и объём. Также можно запустить dxdiag из меню «Пуск».',
      },
      {
        q: 'Достаточно ли соответствовать минимальным требованиям?',
        a: 'Минимальные требования обычно означают, что игра запустится на низких настройках, часто около 30 FPS в 1080p. Эта проверка оценивает FPS относительно выбранной вами цели, чтобы было видно, будет ли игра действительно играбельной на нужных настройках.',
      },
      {
        q: 'Что, если нужной игры нет в списке?',
        a: 'Сравните комплектующие с системными требованиями издателя или используйте калькулятор FPS с ближайшей поддерживаемой игрой на том же движке или в том же жанре. Отсутствие игры в списке не означает, что ваш ПК её не потянет.',
      },
    ],
  },
};

function getFaqs(lang: Locale, slug: ToolSlug, content: ToolContent): Faq[] {
  const copy = COPY[lang] ?? COPY.en;
  const name = FAQ_TOOL_NAME[slug]?.[lang] ?? content.title;
  return [
    ...(EXTRA_FAQS[slug]?.[lang] ?? []),
    { q: copy.benchmarkQuestion(name), a: content.resultGuide },
    { q: copy.methodQuestion(name), a: content.methodologyOverview },
    { q: copy.verifyQuestion, a: content.limitations.join(' ') },
  ];
}

export function PriorityToolResources({
  slug,
  lang,
  content,
  pageUrl,
}: {
  slug: ToolSlug;
  lang: Locale;
  content: ToolContent;
  pageUrl: string;
}) {
  const copy = COPY[lang] ?? COPY.en;
  const faqs = getFaqs(lang, slug, content);
  const guides = GUIDE_SLUGS[slug]
    .map((canonicalSlug) => {
      const localizedSlug = getLocalizedBlogSlug(lang, canonicalSlug);
      const post = getPostBySlug(localizedSlug, lang);
      return post ? { post, href: `/${lang}/blog/${localizedSlug}` } : null;
    })
    .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
  const faqId = `tool-faq-${slug}`;
  const guidesId = `tool-guides-${slug}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section aria-labelledby={faqId} className="space-y-5 border-t pt-10">
        <div className="max-w-3xl">
          <h2 id={faqId} className="flex items-center gap-2 text-3xl font-semibold">
            <CircleHelp className="h-7 w-7 text-blue-600" aria-hidden="true" />
            {copy.faqTitle}
          </h2>
          <p className="mt-2 leading-7 text-muted-foreground">{copy.faqIntro}</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-xl border bg-card p-5">
              <summary className="cursor-pointer font-semibold">{faq.q}</summary>
              <p className="mt-3 leading-7 text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {guides.length > 0 && (
        <section aria-labelledby={guidesId} className="space-y-5 rounded-2xl border border-amber-200 bg-amber-50/40 p-6 dark:border-amber-900 dark:bg-amber-950/20 md:p-8">
          <div className="max-w-3xl">
            <h2 id={guidesId} className="flex items-center gap-2 text-3xl font-semibold">
              <BookOpen className="h-7 w-7 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              {copy.guidesTitle}
            </h2>
            <p className="mt-2 leading-7 text-muted-foreground">{copy.guidesIntro}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {guides.map(({ post, href }) => (
              <Link key={href} href={href} className="group rounded-xl border bg-background p-5 transition hover:border-amber-400 hover:shadow-sm">
                <h3 className="font-semibold group-hover:text-amber-800 dark:group-hover:text-amber-300">{post.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{post.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  {copy.openGuide}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
