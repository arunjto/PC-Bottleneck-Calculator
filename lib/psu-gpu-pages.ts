import type { CPU, GPU } from '@/lib/hardware-database';
import { getCPUById, getGPUById } from '@/lib/hardware-database';
import { getCpuMaxPower } from '@/lib/cpu-power';
import { getGpuVendorPower, type GpuVendorPower } from '@/lib/gpu-vendor-power';
import {
  assessCurrentPsu,
  COMMON_PSU_WATTAGES,
  DEFAULT_PSU_PERIPHERALS,
  estimateDetailedPSUPlanning,
  estimatePsuSpikePeak,
  type CurrentPsuVerdict,
} from '@/lib/psu-model';

/**
 * English per-GPU PSU pages under /en/psu-calculator/[gpu].
 *
 * Connector wording is quoted from the GPU maker's spec page (NVIDIA, AMD and
 * Intel, read 2026-12-06). Board-partner cards can differ; each page says so.
 */
export const PSU_GPU_PAGES_UPDATED = '2026-12-06';

export type PsuGpuPageEntry = {
  slug: string;
  gpuId: string;
  /** Short name used in headings, e.g. "RTX 5070 Ti". */
  shortName: string;
  /** Maker's connector wording for its reference / Founders Edition card. */
  connector?: string;
  /** Extra maker note about partner cards, quoted. */
  partnerConnectorNote?: string;
  /** Card-specific facts and advice, one paragraph each. */
  notes: string[];
  /** Slugs of the cards a buyer is most likely to compare with this one. */
  compare: string[];
};

export const PSU_GPU_PAGES: PsuGpuPageEntry[] = [
  {
    slug: 'rtx-5090',
    gpuId: 'rtx-5090',
    shortName: 'RTX 5090',
    connector: '4x PCIe 8-pin cables (adapter in box) OR 1x 600 W PCIe Gen 5 cable',
    notes: [
      'NVIDIA gives two numbers for this card. Its spec table lists 1000W of required system power for a PC with a Ryzen 9 9950X, while the setup section of the same page says 850W minimum. We use 1000W as the floor, because the RTX 5090 is the card where a short power spike is most likely to trip an older or smaller power supply.',
      'At 575W, the RTX 5090 draws more than any other card on this list. If your power supply has no native 12V-2x6 cable, the adapter needs four separate 8-pin PCIe cables from the PSU, not two cables with daisy-chained plugs. Push the 16-pin plug in until it clicks and avoid bending the cable sharply right at the connector.',
      'A Core i9-14900K is allowed to draw up to 253W at full load, which is why that pairing lands at 1200W in the table below.',
    ],
    compare: ['rtx-5080', 'rtx-4090'],
  },
  {
    slug: 'rtx-5080',
    gpuId: 'rtx-5080',
    shortName: 'RTX 5080',
    connector: '3x PCIe 8-pin cables (adapter in box) OR 1x 450 W or greater PCIe Gen 5 cable',
    notes: [
      'NVIDIA lists 850W of required system power for the RTX 5080, measured with a Ryzen 9 9950X. With a Ryzen 7 9800X3D our own load estimate comes out lower, but the recommended size stays at 850W because it never goes below the maker’s figure.',
      'The adapter in the box takes three 8-pin PCIe plugs. Some power supplies ship with only two separate PCIe cables, so check the cable count as well as the wattage, or pick an ATX 3.1 unit with a native 12V-2x6 cable rated for 450W or more.',
    ],
    compare: ['rtx-5070-ti', 'rtx-5090', 'rx-9070-xt'],
  },
  {
    slug: 'rtx-5070-ti',
    gpuId: 'rtx-5070-Ti',
    shortName: 'RTX 5070 Ti',
    connector: '2x PCIe 8-pin cables (adapter in box) OR 300 W or greater PCIe Gen 5 cable',
    notes: [
      'NVIDIA lists 750W of required system power for the RTX 5070 Ti. It draws 50W more than the RTX 5070, which is usually enough to move a build up one PSU size.',
      'Factory-overclocked partner cards often raise the power limit above the 300W reference figure. If you buy one of those, check the board partner’s own PSU recommendation, or turn on the overclocking option in the calculator.',
    ],
    compare: ['rtx-5070', 'rtx-5080', 'rx-9070-xt'],
  },
  {
    slug: 'rtx-5070',
    gpuId: 'rtx-5070',
    shortName: 'RTX 5070',
    connector: '2x PCIe 8-pin cables (adapter in box) OR 300 W or greater PCIe Gen 5 cable',
    notes: [
      'NVIDIA lists 650W of required system power for the RTX 5070, and with a typical gaming CPU our estimate lands on the same size. A good 650W unit is enough; 750W only makes sense if you plan a bigger GPU later.',
      'If you keep an older power supply, check that it has two separate 8-pin PCIe cables for the adapter, or a native 12V-2x6 cable rated for 300W or more.',
    ],
    compare: ['rtx-5070-ti', 'rtx-5060-ti', 'rx-9070'],
  },
  {
    slug: 'rtx-5060-ti',
    gpuId: 'rtx-5060-Ti',
    shortName: 'RTX 5060 Ti',
    connector: '1x PCIe 8-pin cables OR 300 W or greater PCIe Gen 5 cable (adapter in box)',
    notes: [
      'NVIDIA lists 600W of required system power for the RTX 5060 Ti. Our own load estimate with a mid-range CPU is closer to 500W, so 600W is set by NVIDIA’s figure rather than by the arithmetic, and it leaves room for a faster CPU.',
      'At 180W and a single 8-pin connector, this is an easy card to drop into an older PC. The main thing to check in a prebuilt or office PC is that the power supply has a PCIe 8-pin cable at all.',
    ],
    compare: ['rtx-5060', 'rtx-5070', 'rx-9060-xt'],
  },
  {
    slug: 'rtx-5060',
    gpuId: 'rtx-5060',
    shortName: 'RTX 5060',
    connector: '1x PCIe 8-pin cables OR 300 W or greater PCIe Gen 5 cable (adapter in box)',
    notes: [
      'NVIDIA lists 550W of required system power for the RTX 5060. That is above what the parts add up to with most CPUs, so 550W comes from the maker’s figure and gives a comfortable margin.',
      'At 145W this is the lowest-power RTX 50 desktop card on the list. If your current 450W or 500W unit is a recent, good-quality model with an 8-pin PCIe cable, the "Is my PSU enough?" table below shows how close it is.',
    ],
    compare: ['rtx-5060-ti', 'rtx-4060', 'arc-b580'],
  },
  {
    slug: 'rtx-4090',
    gpuId: 'rtx-4090',
    shortName: 'RTX 4090',
    connector: '3x PCIe 8-pin cables (adapter in box) OR 450 W or greater PCIe Gen 5 cable',
    notes: [
      'NVIDIA lists 850W of required system power for the RTX 4090, but that figure is based on a PC with a Ryzen 9 5900X, a 105W CPU. With today’s higher-power CPUs our estimate goes above it, which is why the table below reaches 1000W.',
      'The RTX 4090 launched with the original 12VHPWR connector. Reports of melted plugs on early cards were mostly traced to connectors that were not fully inserted, so make sure the plug is seated all the way and the cable is not bent hard right at the card.',
    ],
    compare: ['rtx-5090', 'rtx-5080'],
  },
  {
    slug: 'rtx-4070-super',
    gpuId: 'rtx-4070-super',
    shortName: 'RTX 4070 SUPER',
    connector: '2x PCIe 8-pin cables (adapter in box) OR 300 W or greater PCIe Gen 5 cable',
    partnerConnectorNote: 'Certain manufacturer models may use 1x PCIe 8-pin cable.',
    notes: [
      'NVIDIA lists 650W of required system power for the RTX 4070 SUPER, based on a Ryzen 9 5900X system. With a Ryzen 7 9800X3D our estimate is lower than that, so 650W comes from NVIDIA’s figure.',
      'Some partner versions of this card use a single 8-pin connector instead of the 16-pin adapter, so the cable you need depends on the exact model.',
    ],
    compare: ['rtx-5070', 'rtx-4060', 'rx-9070'],
  },
  {
    slug: 'rtx-4060',
    gpuId: 'rtx-4060',
    shortName: 'RTX 4060',
    connector: '1x PCIe 8-pin cables (adapter in box) OR 300 W or greater PCIe Gen 5 cable',
    partnerConnectorNote: 'Certain manufacturer models may use 1x PCIe 6-pin cable or 1x PCIe 8-pin cable.',
    notes: [
      'At 115W the RTX 4060 is the lowest-power card on this list. The parts in a typical build add up to roughly 300W to 400W depending on the CPU, but NVIDIA lists 550W of required system power, so that is what we recommend for a new purchase.',
      'If you are upgrading an older PC and keeping its power supply, the "Is my PSU enough?" table below is the useful part: a healthy 450W or 500W unit covers the load, but leaves less margin than NVIDIA asks for.',
    ],
    compare: ['rtx-5060', 'rx-7600', 'arc-b580'],
  },
  {
    slug: 'rx-9070-xt',
    gpuId: 'rx-9070-XT',
    shortName: 'RX 9070 XT',
    connector: '2x8-Pin',
    notes: [
      'AMD lists a 750W minimum PSU for the RX 9070 XT. With a Ryzen 7 9800X3D our own load estimate rounds to 700W, so the 750W recommendation comes from AMD’s figure.',
      'AMD lists two 8-pin connectors, but board-partner models can use a different number of 8-pin plugs or a 12V-2x6 connector, so check the manual of the exact card.',
      'The 304W board power is about 85W more than the RX 9070. Overclocked partner cards can be set higher still, so use the calculator’s overclocking option if you buy one of those.',
    ],
    compare: ['rx-9070', 'rtx-5070-ti', 'rtx-5080'],
  },
  {
    slug: 'rx-9070',
    gpuId: 'rx-9070',
    shortName: 'RX 9070',
    connector: '2x8-Pin',
    notes: [
      'AMD lists a 650W minimum PSU for the RX 9070, the same figure NVIDIA gives for the RTX 5070. With a gaming CPU such as the Ryzen 7 9800X3D our own estimate is lower, so 650W comes from AMD’s figure.',
      'At 220W it draws about the same as an RTX 4070 SUPER and 30W less than an RTX 5070. Board-partner cards can differ from AMD’s listed connectors, so confirm them on the exact model.',
    ],
    compare: ['rx-9070-xt', 'rtx-5070', 'rtx-4070-super'],
  },
  {
    slug: 'rx-9060-xt',
    gpuId: 'rx-9060-XT-16gb',
    shortName: 'RX 9060 XT 16GB',
    connector: '1x8-Pin',
    notes: [
      'AMD lists a 450W minimum PSU for the RX 9060 XT 16GB. That covers a build with a 65W-class CPU such as the Ryzen 5 5600X, but with a Ryzen 7 9800X3D our estimate rounds up to 500W, which is what we recommend for that pairing.',
      'It draws 20W less than an RTX 5060 Ti, and AMD\u2019s 450W figure is well below NVIDIA\u2019s 600W for that card, so with a gaming CPU the RX 9060 XT needs about 100W less. Board-partner cards differ in power connectors and factory clocks, so confirm both on the exact model.',
    ],
    compare: ['rtx-5060-ti', 'rx-9070', 'rtx-5060'],
  },
  {
    slug: 'rx-7900-xtx',
    gpuId: 'rx-7900-XTX',
    shortName: 'RX 7900 XTX',
    connector: '2x8-Pin',
    notes: [
      'AMD lists an 800W minimum PSU for the RX 7900 XTX and adds that the power supply should deliver more than 65A on its 12V output. Check that figure on the PSU label, not just the wattage.',
      'At 355W the RX 7900 XTX draws about the same as an RTX 5080. Board-partner versions often raise the power limit further, so check the exact card’s PSU recommendation.',
      'Cards in this power class produce large short power spikes, so an ATX 3.x power supply is the safer choice, especially if you keep a high-power CPU.',
    ],
    compare: ['rtx-5080', 'rx-9070-xt', 'rx-7800-xt'],
  },
  {
    slug: 'rx-7800-xt',
    gpuId: 'rx-7800-XT',
    shortName: 'RX 7800 XT',
    connector: '2x8-Pin',
    notes: [
      'AMD lists a 700W minimum PSU for the RX 7800 XT. It is rated at 263W, a little above the RTX 5070, for which NVIDIA lists 650W.',
      'If you are replacing it with an RX 9070, the newer card draws about 40W less and AMD’s minimum drops to 650W, so the same power supply will cover it.',
    ],
    compare: ['rx-9070', 'rx-7900-xtx', 'rtx-5070'],
  },
  {
    slug: 'rx-7600',
    gpuId: 'rx-7600',
    shortName: 'RX 7600',
    connector: '1x8-Pin',
    notes: [
      'AMD lists a 550W minimum PSU for the RX 7600, the same figure NVIDIA gives for the RTX 4060. At 165W it is an easy fit for most power supplies; board-partner cards can differ in power connectors, so check the exact model.',
      'It draws 50W more than an RTX 4060, which matters most if you plan to keep an older 450W or 500W power supply.',
    ],
    compare: ['rtx-4060', 'rx-9060-xt', 'arc-b580'],
  },
  {
    slug: 'arc-b580',
    gpuId: 'arc-b580',
    shortName: 'Arc B580',
    connector: '1 x 8-pin',
    notes: [
      'Intel lists a 600W minimum power supply for the Arc B580. The parts in a typical build add up to well under that, so the 600W recommendation comes from Intel’s figure.',
      'The connector listed above is for Intel’s own reference card. Partner cards can differ, so check the exact model.',
    ],
    compare: ['rtx-5060', 'rtx-4060', 'rx-7600'],
  },
];

/** CPUs shown in the "PSU by CPU" table, from mid-range to high-power. */
export const PSU_GPU_PAGE_CPUS = [
  'ryzen-5-5600X',
  'ryzen-5-7600X',
  'core-ultra-5-245k',
  'i5-14600K',
  'ryzen-7-9800x3d',
  'core-ultra-7-265k',
  'i7-14700K',
  'ryzen-9-9950X',
  'i9-14900K',
] as const;

export const PSU_GPU_PAGE_GAMING_CPU = 'ryzen-7-9800x3d';
export const PSU_GPU_PAGE_HIGH_POWER_CPU = 'i9-14900K';

const PSU_CHECK_SIZES: readonly number[] = COMMON_PSU_WATTAGES;

export function getPsuGpuPage(slug: string) {
  return PSU_GPU_PAGES.find((page) => page.slug === slug);
}

export function getPsuGpuPageByGpuId(gpuId: string) {
  return PSU_GPU_PAGES.find((page) => page.gpuId === gpuId);
}

export function getPsuGpuPagePath(slug: string) {
  return `/en/psu-calculator/${slug}`;
}

export function getPsuCalculatorHref(cpuId: string, gpuId: string) {
  const query = new URLSearchParams({ cpu: cpuId, gpu: gpuId });
  return `/en/psu-calculator?${query.toString()}#psu-calculator-form`;
}

function requireCpu(id: string): CPU {
  const cpu = getCPUById(id);
  if (!cpu) throw new Error(`PSU GPU page references unsupported CPU: ${id}`);
  return cpu;
}

export type PsuGpuPageCpuRow = {
  cpu: CPU;
  cpuPower: number;
  estimatedLoad: number;
  planningWattage: number;
  raisedByMaker: boolean;
  href: string;
};

export type PsuGpuPageCheckRow = {
  wattage: number;
  gaming: CurrentPsuVerdict;
  highPower: CurrentPsuVerdict;
};

export type PsuGpuPageData = {
  entry: PsuGpuPageEntry;
  gpu: GPU;
  vendor?: GpuVendorPower;
  gamingCpu: CPU;
  highPowerCpu: CPU;
  gamingWattage: number;
  highPowerWattage: number;
  gamingLoad: number;
  spikePeak: number;
  cpuRows: PsuGpuPageCpuRow[];
  checkRows: PsuGpuPageCheckRow[];
  compare: Array<{ entry: PsuGpuPageEntry; gpu: GPU; wattage: number }>;
};

export function getPsuGpuPageData(entry: PsuGpuPageEntry): PsuGpuPageData {
  const gpu = getGPUById(entry.gpuId);
  if (!gpu) throw new Error(`PSU GPU page references unsupported GPU: ${entry.gpuId}`);

  const cpuRows = PSU_GPU_PAGE_CPUS.map((id) => {
    const cpu = requireCpu(id);
    const estimate = estimateDetailedPSUPlanning(cpu, gpu, DEFAULT_PSU_PERIPHERALS);
    return {
      cpu,
      cpuPower: getCpuMaxPower(cpu),
      estimatedLoad: estimate.estimatedLoad,
      planningWattage: estimate.planningWattage,
      raisedByMaker: estimate.planningSource === 'gpu-maker',
      href: getPsuCalculatorHref(cpu.id, gpu.id),
    };
  });

  const gamingCpu = requireCpu(PSU_GPU_PAGE_GAMING_CPU);
  const highPowerCpu = requireCpu(PSU_GPU_PAGE_HIGH_POWER_CPU);
  const gaming = estimateDetailedPSUPlanning(gamingCpu, gpu, DEFAULT_PSU_PERIPHERALS);
  const highPower = estimateDetailedPSUPlanning(highPowerCpu, gpu, DEFAULT_PSU_PERIPHERALS);

  // Show the sizes around the answer: two below the gaming-CPU size, then up
  // to one above the high-power-CPU size.
  const lowIndex = Math.max(0, PSU_CHECK_SIZES.findIndex((w) => w >= gaming.planningWattage) - 2);
  const highIndex = PSU_CHECK_SIZES.findIndex((w) => w > highPower.planningWattage);
  const checkSizes = PSU_CHECK_SIZES.slice(lowIndex, highIndex === -1 ? undefined : highIndex + 1);
  const checkRows = checkSizes.map((wattage) => ({
    wattage,
    gaming: assessCurrentPsu(wattage, gaming),
    highPower: assessCurrentPsu(wattage, highPower),
  }));

  const compare = entry.compare.map((slug) => {
    const other = getPsuGpuPage(slug);
    if (!other) throw new Error(`PSU GPU page ${entry.slug} compares with unknown page ${slug}`);
    const otherGpu = getGPUById(other.gpuId);
    if (!otherGpu) throw new Error(`PSU GPU page references unsupported GPU: ${other.gpuId}`);
    return {
      entry: other,
      gpu: otherGpu,
      wattage: estimateDetailedPSUPlanning(gamingCpu, otherGpu, DEFAULT_PSU_PERIPHERALS).planningWattage,
    };
  });

  return {
    entry,
    gpu,
    vendor: getGpuVendorPower(gpu.id),
    gamingCpu,
    highPowerCpu,
    gamingWattage: gaming.planningWattage,
    highPowerWattage: highPower.planningWattage,
    gamingLoad: gaming.estimatedLoad,
    spikePeak: estimatePsuSpikePeak(gaming.estimatedLoad, gpu.tdp),
    cpuRows,
    checkRows,
    compare,
  };
}
