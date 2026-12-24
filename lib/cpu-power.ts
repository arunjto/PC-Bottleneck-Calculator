/**
 * Realistic sustained CPU power for PSU sizing.
 *
 * The hardware database stores each CPU's base rating (`tdp`): AMD's TDP or
 * Intel's Processor Base Power. Under an all-core load a stock CPU is allowed
 * to draw more than that, so PSU sizing uses the maker's power limit instead:
 *
 * - Intel: "Maximum Turbo Power" from Intel's spec pages (read 2026-12-06).
 * - Intel chips whose spec page lists only a TDP (11th gen and older): Intel's
 *   default short-term limit of 1.25 × TDP. Many boards raise this, which the
 *   calculator's overclocking / raised-power-limit option covers.
 * - AMD Ryzen on AM4/AM5: Package Power Tracking (PPT), which AMD sets at
 *   1.35 × TDP for these desktop parts (65W → 88W, 105W → 142W, 120W → 162W,
 *   170W → 230W).
 */

export const INTEL_MAX_TURBO_POWER: Record<string, number> = {
  'core-ultra-7-270k-plus': 250,
  'core-ultra-5-250k-plus': 159,
  'core-ultra-9-285k': 250,
  'core-ultra-7-265k': 250,
  'core-ultra-5-245k': 159,
  'core-ultra-5-225': 121,
  'i9-14900KS': 253,
  'i9-14900K': 253,
  'i7-14700K': 253,
  'i5-14600K': 181,
  'i9-13900KS': 253,
  'i9-13900K': 253,
  'i7-13700K': 253,
  'i5-13600K': 181,
  'i9-12900KS': 241,
  'i9-12900K': 241,
  'i7-12700K': 190,
  'i5-12600K': 150,
};

export const INTEL_DEFAULT_SHORT_TERM_FACTOR = 1.25;
export const AMD_PPT_FACTOR = 1.35;

export type CpuPowerInput = {
  id?: string;
  brand?: string;
  tdp: number;
};

export function getCpuMaxPower(cpu: CpuPowerInput): number {
  const base = Math.max(0, cpu.tdp);
  if (cpu.brand === 'Intel') {
    const published = cpu.id ? INTEL_MAX_TURBO_POWER[cpu.id] : undefined;
    return published ?? Math.round(base * INTEL_DEFAULT_SHORT_TERM_FACTOR);
  }
  if (cpu.brand === 'AMD') {
    return Math.round(base * AMD_PPT_FACTOR);
  }
  return base;
}
