import { getCpuMaxPower, type CpuPowerInput } from '@/lib/cpu-power';
import { getGpuVendorPower } from '@/lib/gpu-vendor-power';

/** CPU or GPU as the PSU model needs it. `id` / `brand` unlock the maker data. */
export type PsuModelComponent = CpuPowerInput;

/**
 * Headroom on top of the estimated load. CPU power is the maker's sustained
 * limit (see lib/cpu-power.ts), so 20% for the planning size lines the result
 * up with GPU makers' own system figures for the same test system.
 */
export const PSU_HEADROOM = {
  lower: 1.1,
  planning: 1.2,
  upgrade: 1.4,
} as const;

export const COMMON_PSU_WATTAGES = [450, 500, 550, 600, 650, 700, 750, 800, 850, 1000, 1200, 1500] as const;

export const PSU_COMPONENT_ASSUMPTIONS = {
  platform: 60,
  ramStick: 5,
  nvme: 8,
  sataSsd: 4,
  hdd: 10,
  caseFan: 3,
  rgbController: 10,
  addInCard: 25,
  usbDevice: 5,
  overclockingRate: 0.15,
  cooling: {
    air: 5,
    aio: 15,
    customLoop: 30,
  },
} as const;

/**
 * Intel's ATX 3.0 design guide describes PSU excursion test points for
 * supplies with a 12VHPWR connector. These are reference requirements for
 * PSU design testing, not a promise that a particular GPU needs these exact
 * values or that TDP alone can determine a connector.
 */
export const PSU_TRANSIENT_REFERENCE = [
  { duration: '100 µs', withHighCurrentConnector: 200, withoutHighCurrentConnector: 150 },
  { duration: '1 ms', withHighCurrentConnector: 180, withoutHighCurrentConnector: 145 },
  { duration: '10 ms', withHighCurrentConnector: 160, withoutHighCurrentConnector: 135 },
  { duration: '100 ms', withHighCurrentConnector: 120, withoutHighCurrentConnector: 110 },
] as const;

export type PsuTransientRisk = 'low' | 'elevated' | 'high';

export type PsuTransientAssessment = {
  combinedGpuPower: number;
  risk: PsuTransientRisk;
  atxRecommendation: 'standard' | 'atx-3-preferred' | 'atx-3-required-to-verify';
  connectorRecommendation: 'vendor-specified' | 'native-high-current-preferred' | 'native-high-current-required-to-verify';
  requiresDedicatedGpuCables: boolean;
};

export function assessPsuTransientRisk(
  gpuPower: number,
  secondGpuPower = 0,
  addInCards = 0,
): PsuTransientAssessment {
  const combinedGpuPower = Math.max(0, gpuPower) + Math.max(0, secondGpuPower);
  const risk: PsuTransientRisk = combinedGpuPower > 350 || secondGpuPower > 0
    ? 'high'
    : combinedGpuPower > 225 || addInCards > 0
      ? 'elevated'
      : 'low';

  return {
    combinedGpuPower,
    risk,
    atxRecommendation: risk === 'high'
      ? 'atx-3-required-to-verify'
      : risk === 'elevated'
        ? 'atx-3-preferred'
        : 'standard',
    connectorRecommendation: risk === 'high'
      ? 'native-high-current-required-to-verify'
      : risk === 'elevated'
        ? 'native-high-current-preferred'
        : 'vendor-specified',
    requiresDedicatedGpuCables: combinedGpuPower > 225 || secondGpuPower > 0,
  };
}

/**
 * GPUs above this board power usually use a high-current (12VHPWR / 12V-2x6)
 * connector and are covered by the stricter ATX 3.x excursion test points.
 */
export const PSU_HIGH_CURRENT_GPU_THRESHOLD = 225;

function getGpuExcursionFactor(gpuPower: number) {
  const shortest = PSU_TRANSIENT_REFERENCE[0];
  const percent = gpuPower > PSU_HIGH_CURRENT_GPU_THRESHOLD
    ? shortest.withHighCurrentConnector
    : shortest.withoutHighCurrentConnector;
  return percent / 100;
}

/**
 * Rough worst-case momentary system draw: the steady estimated load plus the
 * extra GPU power implied by the shortest (100 µs) ATX 3.0 excursion test
 * point. It explains why spikes matter; it is not a measurement and it is not
 * the wattage a PSU label has to match.
 */
export function estimatePsuSpikePeak(
  estimatedLoad: number,
  gpuPower: number,
  secondGpuPower = 0,
): number {
  const extra = [gpuPower, secondGpuPower]
    .filter((power) => power > 0)
    .reduce((sum, power) => sum + power * (getGpuExcursionFactor(power) - 1), 0);
  return Math.round((estimatedLoad + extra) / 10) * 10;
}

export type CurrentPsuVerdict = 'enough' | 'tight' | 'upgrade' | 'too-small';

/**
 * Compares a PSU the user already owns with the same thresholds the result
 * card shows, so "is my PSU enough?" never disagrees with the recommendation.
 */
export function assessCurrentPsu(
  currentWattage: number,
  estimate: Pick<PSUPlanningEstimate, 'estimatedLoad' | 'lowerHeadroomEstimate' | 'planningWattage'>,
): CurrentPsuVerdict {
  if (currentWattage >= estimate.planningWattage) return 'enough';
  if (currentWattage >= estimate.lowerHeadroomEstimate) return 'tight';
  if (currentWattage >= estimate.estimatedLoad) return 'upgrade';
  return 'too-small';
}

export type PsuCoolingType = keyof typeof PSU_COMPONENT_ASSUMPTIONS.cooling;

export type PsuPeripheralSelection = {
  ramSticks: number;
  nvmeDrives: number;
  sataSsds: number;
  hardDrives: number;
  caseFans: number;
  cooling: PsuCoolingType;
  rgbControllers: number;
  addInCards: number;
  usbDevices: number;
  overclocking: boolean;
  manualExtraWatts: number;
};

export const DEFAULT_PSU_PERIPHERALS: PsuPeripheralSelection = {
  ramSticks: 2,
  nvmeDrives: 1,
  sataSsds: 0,
  hardDrives: 0,
  caseFans: 3,
  cooling: 'air',
  rgbControllers: 0,
  addInCards: 0,
  usbDevices: 0,
  overclocking: false,
  manualExtraWatts: 0,
};

export type PsuPeripheralBreakdown = {
  platform: number;
  memory: number;
  nvme: number;
  sataSsds: number;
  hardDrives: number;
  caseFans: number;
  cooling: number;
  rgbControllers: number;
  addInCards: number;
  usbDevices: number;
  secondGpu: number;
  overclocking: number;
  manualExtra: number;
};

export type PsuPlanningSource = 'estimate' | 'gpu-maker';

export interface PSUPlanningEstimate {
  estimatedLoad: number;
  lowerHeadroomEstimate: number;
  planningEstimate: number;
  planningWattage: number;
  upgradeHeadroomEstimate: number;
  upgradePlanningWattage: number;
  systemOverhead: number;
  /** Planning size from the load estimate alone, before the GPU-maker floor. */
  estimatedPlanningWattage: number;
  /** GPU maker's published system PSU figure, 0 when unknown. */
  gpuMakerMinimum: number;
  planningSource: PsuPlanningSource;
}

export interface DetailedPSUPlanningEstimate extends PSUPlanningEstimate {
  peripheralBreakdown: PsuPeripheralBreakdown;
  cpuPower: number;
}

export function roundUpToCommonPSUWattage(requiredWattage: number): number {
  return COMMON_PSU_WATTAGES.find(
    (wattage) => wattage >= requiredWattage
  ) ?? Math.ceil(requiredWattage / 50) * 50;
}

export function estimatePSUPlanning(
  cpu: PsuModelComponent,
  gpu: PsuModelComponent,
  systemOverhead = 150
): PSUPlanningEstimate {
  return estimatePSUPlanningFromPower(
    getCpuMaxPower(cpu),
    gpu.tdp,
    systemOverhead,
    getGpuVendorPower(gpu.id)?.watts ?? 0,
  );
}

/**
 * Core arithmetic. `cpuPower` must already be the CPU's sustained limit (use
 * getCpuMaxPower); `gpuMakerMinimum` is the GPU maker's published system PSU
 * figure, which the recommended size never goes below.
 */
export function estimatePSUPlanningFromPower(
  cpuPower: number,
  gpuPower: number,
  systemOverhead = 150,
  gpuMakerMinimum = 0,
): PSUPlanningEstimate {
  const estimatedLoad = cpuPower + gpuPower + systemOverhead;
  const lowerHeadroomEstimate = Math.round(estimatedLoad * PSU_HEADROOM.lower);
  const planningEstimate = Math.round(estimatedLoad * PSU_HEADROOM.planning);
  const upgradeHeadroomEstimate = Math.round(estimatedLoad * PSU_HEADROOM.upgrade);
  const estimatedPlanningWattage = roundUpToCommonPSUWattage(planningEstimate);
  const floor = Math.max(0, gpuMakerMinimum);
  const planningWattage = Math.max(estimatedPlanningWattage, floor);
  const upgradePlanningWattage = Math.max(roundUpToCommonPSUWattage(upgradeHeadroomEstimate), planningWattage);

  return {
    estimatedLoad,
    lowerHeadroomEstimate,
    planningEstimate,
    planningWattage,
    upgradeHeadroomEstimate,
    upgradePlanningWattage,
    systemOverhead,
    estimatedPlanningWattage,
    gpuMakerMinimum: floor,
    planningSource: floor > estimatedPlanningWattage ? 'gpu-maker' : 'estimate',
  };
}

/**
 * Broad PSU estimate used by build pages and the methodology walkthrough:
 * CPU max power + GPU power + a flat 150W allowance, plus 20% headroom.
 * Same as estimatePSUPlanning(...).planningEstimate, before rounding.
 */
export function calculatePSURequirement(cpu: PsuModelComponent, gpu: PsuModelComponent): number {
  return estimatePSUPlanningFromPower(getCpuMaxPower(cpu), gpu.tdp).planningEstimate;
}

export function estimateDetailedPSUPlanning(
  cpu: PsuModelComponent,
  gpu: PsuModelComponent,
  peripherals: PsuPeripheralSelection,
  secondGpuPower = 0,
): DetailedPSUPlanningEstimate {
  const assumptions = PSU_COMPONENT_ASSUMPTIONS;
  const cpuPower = getCpuMaxPower(cpu);
  const overclockingBase = cpuPower + gpu.tdp + secondGpuPower;
  const peripheralBreakdown: PsuPeripheralBreakdown = {
    platform: assumptions.platform,
    memory: Math.max(0, peripherals.ramSticks) * assumptions.ramStick,
    nvme: Math.max(0, peripherals.nvmeDrives) * assumptions.nvme,
    sataSsds: Math.max(0, peripherals.sataSsds) * assumptions.sataSsd,
    hardDrives: Math.max(0, peripherals.hardDrives) * assumptions.hdd,
    caseFans: Math.max(0, peripherals.caseFans) * assumptions.caseFan,
    cooling: assumptions.cooling[peripherals.cooling],
    rgbControllers: Math.max(0, peripherals.rgbControllers) * assumptions.rgbController,
    addInCards: Math.max(0, peripherals.addInCards) * assumptions.addInCard,
    usbDevices: Math.max(0, peripherals.usbDevices) * assumptions.usbDevice,
    secondGpu: Math.max(0, secondGpuPower),
    overclocking: peripherals.overclocking
      ? Math.round(overclockingBase * assumptions.overclockingRate)
      : 0,
    manualExtra: Math.max(0, Math.round(peripherals.manualExtraWatts)),
  };
  const systemOverhead = Object.values(peripheralBreakdown).reduce((sum, watts) => sum + watts, 0);

  return {
    ...estimatePSUPlanningFromPower(cpuPower, gpu.tdp, systemOverhead, getGpuVendorPower(gpu.id)?.watts ?? 0),
    peripheralBreakdown,
    cpuPower,
  };
}
