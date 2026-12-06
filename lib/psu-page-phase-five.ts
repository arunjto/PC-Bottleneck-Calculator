import type { Locale } from '@/i18n-config';
import type { CurrentPsuVerdict } from '@/lib/psu-model';

/**
 * Phase five: search-intent additions to the PSU page (GPU wattage table,
 * quick-start builds, short spike estimate and "is my PSU enough?").
 */

export const PSU_GPU_TABLE_GPUS = [
  'rtx-5090',
  'rtx-5080',
  'rtx-5070-Ti',
  'rtx-5070',
  'rtx-5060-Ti',
  'rtx-5060',
  'rtx-4090',
  'rtx-4070-super',
  'rtx-4060',
  'rx-9070-XT',
  'rx-9070',
  'rx-9060-XT-16gb',
  'rx-7900-XTX',
  'rx-7800-XT',
  'rx-7600',
  'arc-b580',
] as const;

export { GPU_VENDOR_POWER as PSU_GPU_VENDOR_POWER, getGpuVendorPower } from '@/lib/gpu-vendor-power';

/** Reference CPUs for the two GPU-table columns. */
export const PSU_GPU_TABLE_CPUS = {
  gaming: 'ryzen-7-9800x3d',
  highPower: 'ryzen-9-9950X',
} as const;

export const PSU_QUICK_START_BUILDS = [
  { cpuId: 'ryzen-5-7600X', gpuId: 'rtx-5060-Ti' },
  { cpuId: 'ryzen-7-9800x3d', gpuId: 'rtx-5070' },
  { cpuId: 'ryzen-7-9800x3d', gpuId: 'rx-9070-XT' },
  { cpuId: 'ryzen-9-9950X', gpuId: 'rtx-5090' },
] as const;

export const PSU_PAGE_UPDATED = '2026-12-06';

export type PsuPhaseFiveCopy = {
  gpuTable: {
    eyebrow: string;
    title: string;
    intro: string;
    gpu: string;
    boardPower: string;
    withCpu: (cpuName: string, watts: number) => string;
    spike: string;
    note: string;
    updated: (date: string) => string;
    vendor: string;
    vendorMissing: string;
    vendorNote: string;
  };
  examplesSpike: string;
  quickStart: string;
  spike: {
    label: string;
    description: string;
  };
  currentPsu: {
    label: string;
    placeholder: string;
    help: string;
    title: string;
    emptyPrompt: string;
    verdictTitle: Record<CurrentPsuVerdict, string>;
    verdictBody: Record<CurrentPsuVerdict, (current: number, recommended: number, load: number) => string>;
    spikeNote: string;
    vendorNote: string;
  };
  makerFloor: {
    raised: (maker: string, estimate: number, watts: number) => string;
    covered: (maker: string, watts: number) => string;
  };
  cpuPowerLabel: (baseWatts: number, maxWatts: number) => string;
};

const COPY: Record<Locale, PsuPhaseFiveCopy> = {
  en: {
    gpuTable: {
      eyebrow: 'Quick answer',
      title: 'PSU wattage by graphics card',
      intro: 'The graphics card decides most of your PSU size. Find your GPU below to see the recommended PSU with a typical gaming CPU and with a high-power CPU, using the same defaults as the calculator.',
      gpu: 'Graphics card',
      boardPower: 'GPU power',
      withCpu: (cpuName, watts) => `PSU with ${cpuName} (${watts}W)`,
      spike: 'Short spike estimate',
      note: 'The spike column adds the extra GPU power allowed by the shortest ATX 3.0 test point (up to 2× for high-power cards, 1.5× for others) for well under a millisecond. ATX 3.x power supplies are built to ride through these spikes, so you do not need a PSU rated for the spike figure. Older ATX 2.x units may shut down, so give them more margin. Connectors differ between board partners: check the exact card.',
      updated: (date) => `Table generated from our hardware database. Page last updated ${date}.`,
      vendor: 'GPU maker’s figure',
      vendorMissing: 'Check AMD’s spec page',
      vendorNote: 'GPU makers publish their own PSU figure for their reference card. NVIDIA bases it on a Ryzen 9 9950X system and leaves room for factory-overclocked cards. Our recommended sizes never go below the maker’s figure: when our own estimate is lower, the table shows the maker’s number.',
    },
    examplesSpike: 'Short spike estimate',
    quickStart: 'Try a popular build:',
    makerFloor: {
      raised: (maker, estimate, watts) => `Our load estimate alone gives ${estimate}W, but ${maker} lists ${watts}W for its reference version of this card, so the recommendation is raised to ${watts}W.`,
      covered: (maker, watts) => `${maker} lists ${watts}W for its reference version of this card. This recommendation already meets it.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts}W rated, up to ${maxWatts}W under full load`,
    spike: {
      label: 'Short spike estimate',
      description: 'Rough worst-case draw for well under a millisecond. ATX 3.x units are tested to absorb it; older ATX 2.x units may shut down.',
    },
    currentPsu: {
      label: 'Your current PSU (optional)',
      placeholder: 'e.g. 650',
      help: 'Enter the wattage on your power supply label to check whether it is enough for this build.',
      title: 'Is my current PSU enough?',
      emptyPrompt: 'Enter the wattage printed on your power supply to compare it with this build.',
      verdictTitle: {
        enough: 'Yes, it is enough',
        tight: 'It works, with little headroom',
        upgrade: 'Upgrade recommended',
        'too-small': 'Too small for this build',
      },
      verdictBody: {
        enough: (current, recommended) => `Your ${current}W unit meets the ${recommended}W recommended size for this build.`,
        tight: (current, recommended) => `Your ${current}W unit covers the estimated load with some margin, but it is below the ${recommended}W recommended size. A good-quality unit should run this build; plan a bigger PSU if you upgrade the GPU.`,
        upgrade: (current, recommended, load) => `Your ${current}W unit is only just above the ${load}W estimated load. Shutdowns under heavy gaming are likely. Aim for about ${recommended}W.`,
        'too-small': (current, recommended, load) => `Your ${current}W unit is below the ${load}W estimated load. Replace it with a ${recommended}W or larger PSU before using this build.`,
      },
      spikeNote: 'This GPU can spike well above its rated power. If your PSU is an older ATX 2.x model, give it more margin or choose an ATX 3.x unit.',
      vendorNote: 'Also check the graphics card maker’s recommended system power; if it is higher, use that number.',
    },
  },
  it: {
    gpuTable: {
      eyebrow: 'Risposta rapida',
      title: 'Wattaggio dell’alimentatore per scheda video',
      intro: 'È la scheda video a decidere quasi tutto il wattaggio. Trova la tua GPU per vedere l’alimentatore consigliato con una CPU da gaming tipica e con una CPU ad alto consumo, con le stesse impostazioni del calcolatore.',
      gpu: 'Scheda video',
      boardPower: 'Potenza GPU',
      withCpu: (cpuName, watts) => `PSU con ${cpuName} (${watts}W)`,
      spike: 'Stima dei picchi brevi',
      note: 'La colonna dei picchi aggiunge la potenza extra della GPU prevista dal punto di test ATX 3.0 più breve (fino a 2× per le schede potenti, 1,5× per le altre) per molto meno di un millisecondo. Gli alimentatori ATX 3.x sono progettati per reggere questi picchi, quindi non serve un PSU con quel wattaggio. I vecchi ATX 2.x possono spegnersi: lascia più margine. I connettori cambiano tra i produttori: controlla la scheda esatta.',
      updated: (date) => `Tabella generata dal nostro database hardware. Pagina aggiornata il ${date}.`,
      vendor: 'Dato del produttore GPU',
      vendorMissing: 'Vedi la scheda tecnica AMD',
      vendorNote: 'I produttori di GPU pubblicano un proprio valore di alimentatore per la scheda di riferimento. NVIDIA lo calcola su un sistema con Ryzen 9 9950X e lascia margine per le schede overcloccate. I nostri tagli consigliati non scendono mai sotto il dato del produttore: quando la nostra stima è più bassa, la tabella mostra il valore del produttore.',
    },
    examplesSpike: 'Stima dei picchi brevi',
    quickStart: 'Prova una build popolare:',
    makerFloor: {
      raised: (maker, estimate, watts) => `La sola stima del carico dà ${estimate}W, ma ${maker} indica ${watts}W per la versione di riferimento di questa scheda, quindi la raccomandazione sale a ${watts}W.`,
      covered: (maker, watts) => `${maker} indica ${watts}W per la versione di riferimento di questa scheda. Questa raccomandazione lo rispetta già.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts}W nominali, fino a ${maxWatts}W a pieno carico`,
    spike: {
      label: 'Stima dei picchi brevi',
      description: 'Assorbimento massimo approssimativo per molto meno di un millisecondo. Gli ATX 3.x sono testati per reggerlo; i vecchi ATX 2.x possono spegnersi.',
    },
    currentPsu: {
      label: 'Il tuo alimentatore attuale (facoltativo)',
      placeholder: 'es. 650',
      help: 'Inserisci il wattaggio sull’etichetta dell’alimentatore per sapere se basta per questa build.',
      title: 'Il mio alimentatore attuale basta?',
      emptyPrompt: 'Inserisci il wattaggio stampato sul tuo alimentatore per confrontarlo con questa build.',
      verdictTitle: {
        enough: 'Sì, basta',
        tight: 'Funziona, ma con poco margine',
        upgrade: 'Meglio sostituirlo',
        'too-small': 'Troppo piccolo per questa build',
      },
      verdictBody: {
        enough: (current, recommended) => `Il tuo alimentatore da ${current}W raggiunge i ${recommended}W consigliati per questa build.`,
        tight: (current, recommended) => `Il tuo alimentatore da ${current}W copre il carico stimato con un piccolo margine, ma è sotto i ${recommended}W consigliati. Un buon modello dovrebbe reggere; prevedi un PSU più grande se cambi GPU.`,
        upgrade: (current, recommended, load) => `Il tuo alimentatore da ${current}W supera di poco il carico stimato di ${load}W. Sono probabili spegnimenti nei giochi pesanti. Punta a circa ${recommended}W.`,
        'too-small': (current, recommended, load) => `Il tuo alimentatore da ${current}W è sotto il carico stimato di ${load}W. Sostituiscilo con un PSU da almeno ${recommended}W.`,
      },
      spikeNote: 'Questa GPU può avere picchi ben oltre la potenza nominale. Se il tuo alimentatore è un vecchio ATX 2.x, lascia più margine o scegli un ATX 3.x.',
      vendorNote: 'Controlla anche la potenza di sistema consigliata dal produttore della scheda video; se è più alta, usa quella.',
    },
  },
  fr: {
    gpuTable: {
      eyebrow: 'Réponse rapide',
      title: 'Puissance d’alimentation par carte graphique',
      intro: 'C’est la carte graphique qui fixe l’essentiel de la puissance. Trouvez votre GPU pour voir l’alimentation conseillée avec un processeur gaming courant et avec un processeur gourmand, avec les mêmes réglages que le calculateur.',
      gpu: 'Carte graphique',
      boardPower: 'Puissance GPU',
      withCpu: (cpuName, watts) => `Alimentation avec ${cpuName} (${watts} W)`,
      spike: 'Estimation des pics brefs',
      note: 'La colonne des pics ajoute la puissance GPU supplémentaire prévue par le point de test ATX 3.0 le plus court (jusqu’à 2× pour les cartes puissantes, 1,5× pour les autres), pendant bien moins d’une milliseconde. Les alimentations ATX 3.x sont conçues pour encaisser ces pics : inutile d’acheter une alimentation de cette puissance. Les anciennes ATX 2.x peuvent se couper, prévoyez plus de marge. Les connecteurs varient selon les fabricants : vérifiez la carte exacte.',
      updated: (date) => `Tableau généré depuis notre base de données matérielle. Page mise à jour le ${date}.`,
      vendor: 'Valeur du fabricant GPU',
      vendorMissing: 'Voir la fiche technique AMD',
      vendorNote: 'Les fabricants de GPU publient leur propre puissance d’alimentation pour la carte de référence. NVIDIA la calcule avec un Ryzen 9 9950X et garde de la marge pour les cartes overclockées d’usine. Nos puissances conseillées ne descendent jamais sous la valeur du fabricant : quand notre estimation est plus basse, le tableau affiche celle du fabricant.',
    },
    examplesSpike: 'Estimation des pics brefs',
    quickStart: 'Essayez une config populaire :',
    makerFloor: {
      raised: (maker, estimate, watts) => `Notre estimation de charge seule donne ${estimate} W, mais ${maker} indique ${watts} W pour la version de référence de cette carte : la recommandation passe donc à ${watts} W.`,
      covered: (maker, watts) => `${maker} indique ${watts} W pour la version de référence de cette carte. Cette recommandation l’atteint déjà.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts} W nominaux, jusqu’à ${maxWatts} W en pleine charge`,
    spike: {
      label: 'Estimation des pics brefs',
      description: 'Consommation maximale approximative pendant bien moins d’une milliseconde. Les ATX 3.x sont testées pour l’encaisser ; les anciennes ATX 2.x peuvent se couper.',
    },
    currentPsu: {
      label: 'Votre alimentation actuelle (facultatif)',
      placeholder: 'ex. 650',
      help: 'Saisissez la puissance indiquée sur l’étiquette de votre alimentation pour savoir si elle suffit.',
      title: 'Mon alimentation actuelle suffit-elle ?',
      emptyPrompt: 'Saisissez la puissance inscrite sur votre alimentation pour la comparer à cette configuration.',
      verdictTitle: {
        enough: 'Oui, elle suffit',
        tight: 'Ça passe, avec peu de marge',
        upgrade: 'Remplacement conseillé',
        'too-small': 'Trop faible pour cette config',
      },
      verdictBody: {
        enough: (current, recommended) => `Votre alimentation de ${current} W atteint les ${recommended} W conseillés pour cette configuration.`,
        tight: (current, recommended) => `Votre alimentation de ${current} W couvre la charge estimée avec une petite marge, mais reste sous les ${recommended} W conseillés. Un bon modèle devrait suffire ; prévoyez plus grand si vous changez de GPU.`,
        upgrade: (current, recommended, load) => `Votre alimentation de ${current} W dépasse à peine la charge estimée de ${load} W. Des coupures en jeu sont probables. Visez environ ${recommended} W.`,
        'too-small': (current, recommended, load) => `Votre alimentation de ${current} W est sous la charge estimée de ${load} W. Remplacez-la par une alimentation d’au moins ${recommended} W.`,
      },
      spikeNote: 'Ce GPU peut dépasser nettement sa puissance nominale lors de pics. Si votre alimentation est une ancienne ATX 2.x, prévoyez plus de marge ou choisissez une ATX 3.x.',
      vendorNote: 'Vérifiez aussi la puissance système conseillée par le fabricant de la carte graphique ; si elle est plus élevée, retenez-la.',
    },
  },
  de: {
    gpuTable: {
      eyebrow: 'Schnelle Antwort',
      title: 'Netzteil-Leistung nach Grafikkarte',
      intro: 'Die Grafikkarte bestimmt den größten Teil der Netzteilgröße. Suchen Sie Ihre GPU, um das empfohlene Netzteil mit einer typischen Gaming-CPU und mit einer stromhungrigen CPU zu sehen, mit denselben Standardwerten wie der Rechner.',
      gpu: 'Grafikkarte',
      boardPower: 'GPU-Leistung',
      withCpu: (cpuName, watts) => `Netzteil mit ${cpuName} (${watts} W)`,
      spike: 'Kurze Lastspitzen (Schätzung)',
      note: 'Die Spalte für Lastspitzen addiert die zusätzliche GPU-Leistung aus dem kürzesten ATX-3.0-Testpunkt (bis 2× bei starken Karten, sonst 1,5×) für deutlich unter einer Millisekunde. ATX-3.x-Netzteile sind dafür ausgelegt, Sie brauchen also kein Netzteil mit dieser Nennleistung. Ältere ATX-2.x-Geräte können abschalten – planen Sie mehr Reserve ein. Anschlüsse unterscheiden sich je nach Boardpartner: Prüfen Sie die genaue Karte.',
      updated: (date) => `Tabelle aus unserer Hardware-Datenbank erzeugt. Seite zuletzt aktualisiert am ${date}.`,
      vendor: 'Angabe des GPU-Herstellers',
      vendorMissing: 'Siehe AMD-Datenblatt',
      vendorNote: 'GPU-Hersteller veröffentlichen eigene Netzteilangaben für ihre Referenzkarte. NVIDIA rechnet mit einem Ryzen-9-9950X-System und lässt Reserve für werkseitig übertaktete Karten. Unsere Empfehlungen liegen nie unter der Herstellerangabe: Ist unsere eigene Schätzung niedriger, zeigt die Tabelle den Herstellerwert.',
    },
    examplesSpike: 'Kurze Lastspitzen (Schätzung)',
    quickStart: 'Beliebten Build testen:',
    makerFloor: {
      raised: (maker, estimate, watts) => `Unsere Lastschätzung allein ergibt ${estimate} W, aber ${maker} nennt ${watts} W für die Referenzversion dieser Karte. Die Empfehlung wird daher auf ${watts} W angehoben.`,
      covered: (maker, watts) => `${maker} nennt ${watts} W für die Referenzversion dieser Karte. Diese Empfehlung erfüllt das bereits.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts} W Nennwert, bis ${maxWatts} W unter Volllast`,
    spike: {
      label: 'Kurze Lastspitzen (Schätzung)',
      description: 'Grober Höchstwert für deutlich unter einer Millisekunde. ATX-3.x-Netzteile werden darauf geprüft; ältere ATX-2.x-Geräte können abschalten.',
    },
    currentPsu: {
      label: 'Ihr aktuelles Netzteil (optional)',
      placeholder: 'z. B. 650',
      help: 'Geben Sie die Leistung vom Typenschild Ihres Netzteils ein, um zu prüfen, ob es reicht.',
      title: 'Reicht mein aktuelles Netzteil?',
      emptyPrompt: 'Geben Sie die Leistung vom Typenschild Ihres Netzteils ein, um sie mit diesem Build zu vergleichen.',
      verdictTitle: {
        enough: 'Ja, das reicht',
        tight: 'Reicht, aber mit wenig Reserve',
        upgrade: 'Austausch empfohlen',
        'too-small': 'Zu schwach für diesen Build',
      },
      verdictBody: {
        enough: (current, recommended) => `Ihr ${current}-W-Netzteil erreicht die empfohlenen ${recommended} W für diesen Build.`,
        tight: (current, recommended) => `Ihr ${current}-W-Netzteil deckt die geschätzte Last mit etwas Reserve, liegt aber unter den empfohlenen ${recommended} W. Ein gutes Modell sollte reichen; planen Sie bei einem GPU-Upgrade ein größeres Netzteil.`,
        upgrade: (current, recommended, load) => `Ihr ${current}-W-Netzteil liegt nur knapp über der geschätzten Last von ${load} W. Abschaltungen beim Spielen sind wahrscheinlich. Planen Sie etwa ${recommended} W ein.`,
        'too-small': (current, recommended, load) => `Ihr ${current}-W-Netzteil liegt unter der geschätzten Last von ${load} W. Ersetzen Sie es durch ein Netzteil mit mindestens ${recommended} W.`,
      },
      spikeNote: 'Diese GPU kann kurzzeitig deutlich über ihre Nennleistung springen. Bei einem älteren ATX-2.x-Netzteil mehr Reserve einplanen oder ein ATX-3.x-Modell wählen.',
      vendorNote: 'Prüfen Sie auch die vom Grafikkartenhersteller empfohlene Systemleistung; ist sie höher, gilt dieser Wert.',
    },
  },
  es: {
    gpuTable: {
      eyebrow: 'Respuesta rápida',
      title: 'Potencia de fuente según la tarjeta gráfica',
      intro: 'La tarjeta gráfica decide casi toda la potencia de la fuente. Busca tu GPU para ver la fuente recomendada con un procesador gaming típico y con un procesador de alto consumo, con los mismos valores que la calculadora.',
      gpu: 'Tarjeta gráfica',
      boardPower: 'Potencia de la GPU',
      withCpu: (cpuName, watts) => `Fuente con ${cpuName} (${watts} W)`,
      spike: 'Estimación de picos breves',
      note: 'La columna de picos suma la potencia extra de la GPU que permite el punto de prueba ATX 3.0 más corto (hasta 2× en tarjetas potentes, 1,5× en las demás) durante mucho menos de un milisegundo. Las fuentes ATX 3.x están diseñadas para aguantar estos picos, así que no necesitas una fuente de esa potencia. Las ATX 2.x antiguas pueden apagarse: deja más margen. Los conectores cambian según el fabricante: revisa la tarjeta exacta.',
      updated: (date) => `Tabla generada con nuestra base de datos de hardware. Página actualizada el ${date}.`,
      vendor: 'Cifra del fabricante de la GPU',
      vendorMissing: 'Consulta la ficha de AMD',
      vendorNote: 'Los fabricantes de GPU publican su propia cifra de fuente para la tarjeta de referencia. NVIDIA la calcula con un sistema Ryzen 9 9950X y deja margen para tarjetas con overclock de fábrica. Nuestras potencias recomendadas nunca bajan de la cifra del fabricante: cuando nuestra estimación es menor, la tabla muestra la del fabricante.',
    },
    examplesSpike: 'Estimación de picos breves',
    quickStart: 'Prueba una configuración popular:',
    makerFloor: {
      raised: (maker, estimate, watts) => `Nuestra estimación de carga por sí sola da ${estimate} W, pero ${maker} indica ${watts} W para la versión de referencia de esta tarjeta, así que la recomendación sube a ${watts} W.`,
      covered: (maker, watts) => `${maker} indica ${watts} W para la versión de referencia de esta tarjeta. Esta recomendación ya la cumple.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts} W nominales, hasta ${maxWatts} W a plena carga`,
    spike: {
      label: 'Estimación de picos breves',
      description: 'Consumo máximo aproximado durante mucho menos de un milisegundo. Las ATX 3.x se prueban para soportarlo; las ATX 2.x antiguas pueden apagarse.',
    },
    currentPsu: {
      label: 'Tu fuente actual (opcional)',
      placeholder: 'p. ej. 650',
      help: 'Escribe los vatios de la etiqueta de tu fuente para saber si alcanza para esta configuración.',
      title: '¿Mi fuente actual es suficiente?',
      emptyPrompt: 'Escribe los vatios impresos en tu fuente para compararla con esta configuración.',
      verdictTitle: {
        enough: 'Sí, es suficiente',
        tight: 'Alcanza, pero con poco margen',
        upgrade: 'Conviene cambiarla',
        'too-small': 'Se queda corta para esta configuración',
      },
      verdictBody: {
        enough: (current, recommended) => `Tu fuente de ${current} W cumple los ${recommended} W recomendados para esta configuración.`,
        tight: (current, recommended) => `Tu fuente de ${current} W cubre la carga estimada con algo de margen, pero está por debajo de los ${recommended} W recomendados. Una fuente de calidad debería aguantar; piensa en una mayor si cambias la GPU.`,
        upgrade: (current, recommended, load) => `Tu fuente de ${current} W apenas supera la carga estimada de ${load} W. Es probable que se apague en juegos exigentes. Apunta a unos ${recommended} W.`,
        'too-small': (current, recommended, load) => `Tu fuente de ${current} W está por debajo de la carga estimada de ${load} W. Cámbiala por una de ${recommended} W o más.`,
      },
      spikeNote: 'Esta GPU puede tener picos muy por encima de su potencia nominal. Si tu fuente es una ATX 2.x antigua, deja más margen o elige una ATX 3.x.',
      vendorNote: 'Revisa también la potencia de sistema que recomienda el fabricante de la tarjeta gráfica; si es mayor, usa esa cifra.',
    },
  },
  ru: {
    gpuTable: {
      eyebrow: 'Быстрый ответ',
      title: 'Мощность блока питания по видеокарте',
      intro: 'Мощность блока питания в основном определяет видеокарта. Найдите свою GPU, чтобы увидеть рекомендуемый блок питания с типичным игровым процессором и с прожорливым процессором — с теми же настройками, что и в калькуляторе.',
      gpu: 'Видеокарта',
      boardPower: 'Мощность GPU',
      withCpu: (cpuName, watts) => `БП с ${cpuName} (${watts} Вт)`,
      spike: 'Оценка кратких пиков',
      note: 'Колонка пиков добавляет дополнительную мощность GPU по самой короткой контрольной точке ATX 3.0 (до 2× для мощных карт, 1,5× для остальных) длительностью намного меньше миллисекунды. Блоки питания ATX 3.x рассчитаны выдерживать такие пики, поэтому брать БП на эту мощность не нужно. Старые ATX 2.x могут отключаться — оставьте больший запас. Разъёмы зависят от производителя карты: проверьте конкретную модель.',
      updated: (date) => `Таблица построена по нашей базе железа. Страница обновлена ${date}.`,
      vendor: 'Данные производителя GPU',
      vendorMissing: 'См. характеристики на сайте AMD',
      vendorNote: 'Производители GPU публикуют свою мощность БП для эталонной карты. NVIDIA считает её для системы с Ryzen 9 9950X и оставляет запас для заводского разгона. Наши рекомендации никогда не опускаются ниже цифры производителя: если наша оценка ниже, в таблице показано значение производителя.',
    },
    examplesSpike: 'Оценка кратких пиков',
    quickStart: 'Попробуйте популярную сборку:',
    makerFloor: {
      raised: (maker, estimate, watts) => `Наша оценка нагрузки сама по себе даёт ${estimate} Вт, но ${maker} указывает ${watts} Вт для эталонной версии этой карты, поэтому рекомендация повышена до ${watts} Вт.`,
      covered: (maker, watts) => `${maker} указывает ${watts} Вт для эталонной версии этой карты. Эта рекомендация уже её покрывает.`,
    },
    cpuPowerLabel: (baseWatts, maxWatts) => `${baseWatts} Вт номинал, до ${maxWatts} Вт под полной нагрузкой`,
    spike: {
      label: 'Оценка кратких пиков',
      description: 'Грубая оценка максимального потребления длительностью намного меньше миллисекунды. ATX 3.x проверяются на такие пики; старые ATX 2.x могут отключаться.',
    },
    currentPsu: {
      label: 'Ваш текущий блок питания (необязательно)',
      placeholder: 'например, 650',
      help: 'Введите мощность с наклейки блока питания, чтобы проверить, хватит ли его для этой сборки.',
      title: 'Хватит ли моего блока питания?',
      emptyPrompt: 'Введите мощность, указанную на вашем блоке питания, чтобы сравнить её с этой сборкой.',
      verdictTitle: {
        enough: 'Да, хватит',
        tight: 'Хватит, но с малым запасом',
        upgrade: 'Лучше заменить',
        'too-small': 'Слишком слабый для этой сборки',
      },
      verdictBody: {
        enough: (current, recommended) => `Ваш блок питания на ${current} Вт соответствует рекомендуемым ${recommended} Вт для этой сборки.`,
        tight: (current, recommended) => `Ваш блок питания на ${current} Вт покрывает расчётную нагрузку с небольшим запасом, но ниже рекомендуемых ${recommended} Вт. Качественной модели должно хватить; при замене видеокарты планируйте БП мощнее.`,
        upgrade: (current, recommended, load) => `Ваш блок питания на ${current} Вт лишь немного выше расчётной нагрузки ${load} Вт. В тяжёлых играх вероятны отключения. Ориентируйтесь примерно на ${recommended} Вт.`,
        'too-small': (current, recommended, load) => `Ваш блок питания на ${current} Вт ниже расчётной нагрузки ${load} Вт. Замените его на БП мощностью от ${recommended} Вт.`,
      },
      spikeNote: 'Эта видеокарта может кратковременно потреблять заметно больше номинала. Если у вас старый ATX 2.x, оставьте больший запас или выберите ATX 3.x.',
      vendorNote: 'Проверьте также рекомендуемую мощность системы от производителя видеокарты; если она выше, ориентируйтесь на неё.',
    },
  },
};

export function getPsuPhaseFiveCopy(lang: Locale): PsuPhaseFiveCopy {
  return COPY[lang] ?? COPY.en;
}

export function formatPsuUpdatedDate(lang: Locale, isoDate = PSU_PAGE_UPDATED): string {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${isoDate}T00:00:00Z`));
}
