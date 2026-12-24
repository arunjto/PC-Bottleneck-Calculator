/**
 * PSU figures published by the GPU maker for its own reference / Founders
 * Edition card, read from the official spec pages on 2026-12-06. NVIDIA calls
 * it "Required System Power" (RTX 50 measured with a Ryzen 9 9950X system,
 * RTX 40 with a Ryzen 9 5900X); Intel lists a "Minimum Power Supply Unit";
 * AMD lists a "Minimum PSU Recommendation".
 *
 * The PSU model uses these as a floor for the recommended size.
 */
export type GpuVendorPower = { watts: number; maker: 'NVIDIA' | 'AMD' | 'Intel'; source: string };

export const GPU_VENDOR_POWER: Record<string, GpuVendorPower> = {
  'rtx-5090': { watts: 1000, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/' },
  'rtx-5080': { watts: 850, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5080/' },
  'rtx-5070-Ti': { watts: 750, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/' },
  'rtx-5070': { watts: 650, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/' },
  'rtx-5060-Ti': { watts: 600, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5060-family/' },
  'rtx-5060-ti-8gb': { watts: 600, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5060-family/' },
  'rtx-5060': { watts: 550, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5060-family/' },
  'rtx-4090': { watts: 850, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/' },
  'rtx-4070-super': { watts: 650, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/' },
  'rtx-4060': { watts: 550, maker: 'NVIDIA', source: 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4060-4060ti/' },
  'rx-9070-XT': { watts: 750, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070xt.html' },
  'rx-9070': { watts: 650, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070.html' },
  'rx-9060-XT-16gb': { watts: 450, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9060xt.html' },
  'rx-9050': { watts: 450, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9050.html' },
  'rx-7900-XTX': { watts: 800, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7900xtx.html' },
  'rx-7800-XT': { watts: 700, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7800-xt.html' },
  'rx-7600': { watts: 550, maker: 'AMD', source: 'https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7600.html' },
  'arc-b580': { watts: 600, maker: 'Intel', source: 'https://www.intel.com/content/www/us/en/products/sku/241598/intel-arc-b580-graphics/specifications.html' },
};

export function getGpuVendorPower(gpuId: string | undefined): GpuVendorPower | undefined {
  return gpuId ? GPU_VENDOR_POWER[gpuId] : undefined;
}
