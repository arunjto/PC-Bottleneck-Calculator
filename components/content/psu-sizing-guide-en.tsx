import Link from 'next/link';
import { getCPUById, getGPUById } from '@/lib/hardware-database';
import { getCpuMaxPower } from '@/lib/cpu-power';
import { DEFAULT_PSU_PERIPHERALS, estimateDetailedPSUPlanning } from '@/lib/psu-model';
import { getGpuVendorPower } from '@/lib/psu-page-phase-five';

/**
 * English-only sizing guide. It replaces the older generic PSU guide on /en,
 * whose sections repeated the methodology and buying-decision blocks.
 */
export function PsuSizingGuideEn() {
  const cpu = getCPUById('ryzen-7-9800x3d');
  const gpu = getGPUById('rtx-5080');
  if (!cpu || !gpu) throw new Error('PSU sizing guide references unsupported hardware');

  const estimate = estimateDetailedPSUPlanning(cpu, gpu, DEFAULT_PSU_PERIPHERALS);
  const nvidia = getGpuVendorPower(gpu.id)?.watts;
  const intelCpu = getCPUById('i9-14900K');
  const intelMax = intelCpu ? getCpuMaxPower(intelCpu) : undefined;

  return (
    <section aria-labelledby="psu-sizing-guide-title" className="space-y-8 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">Sizing guide</p>
        <h2 id="psu-sizing-guide-title" className="text-2xl font-bold tracking-tight md:text-3xl">
          Why PSU calculators give different answers
        </h2>
        <p className="leading-7 text-muted-foreground">
          Put the same Ryzen 7 9800X3D and RTX 5080 build into a few calculators and the answers can differ by one or two PSU
          sizes. Corsair&apos;s calculator page suggests 850W–1000W for that pairing.
          {nvidia ? <> NVIDIA lists {nvidia}W of required system power for the RTX 5080.</> : null} This calculator puts the
          load at about {estimate.estimatedLoad}W, which rounds to {estimate.estimatedPlanningWattage}W with 20% headroom,
          and recommends {estimate.planningWattage}W
          {estimate.planningSource === 'gpu-maker' ? ' because it never goes below the GPU maker’s figure' : null}.
          The gap between tools comes from four choices.
        </p>
        <ul className="space-y-3 leading-7 text-muted-foreground">
          <li>
            <strong className="text-foreground">Which CPU power figure.</strong> The number on the box is a base rating.
            {intelCpu && intelMax ? (
              <> A {intelCpu.name} is rated at {intelCpu.tdp}W but Intel allows it to draw up to {intelMax}W under load.</>
            ) : null}{' '}
            Calculators that use the base rating can come out 100W or more too low. We use Intel&apos;s Maximum Turbo Power
            and AMD&apos;s package power limit (PPT) instead.
          </li>
          <li>
            <strong className="text-foreground">What gets counted.</strong> This calculator only adds the parts you select:
            two RAM sticks, one NVMe drive, three fans and an air cooler by default. Corsair adds a fixed allowance that
            covers up to four RAM sticks, four M.2 drives, an AIO cooler and ten RGB fans, whether you have them or not.
          </li>
          <li>
            <strong className="text-foreground">How much headroom.</strong> We add 20% to the estimated load and round up
            to a common PSU size. Tools that add upgrade headroom by default land one size higher.
          </li>
          <li>
            <strong className="text-foreground">Which test system.</strong> GPU makers size their figure for a worst-case
            system and for factory-overclocked cards. NVIDIA&apos;s RTX 50 figures assume a Ryzen 9 9950X. Where NVIDIA, AMD or
            Intel publish a figure, our recommended size never goes below it.
          </li>
        </ul>
        <p className="leading-7">
          <strong>Which number to buy:</strong> the recommended size, unless the manual for your exact board-partner card
          asks for more. Factory-overclocked cards sometimes do. The table above shows our numbers next to the maker&apos;s,
          and the full formula with every per-part allowance is on the{' '}
          <Link href="/en/methodology" className="font-medium text-primary hover:underline">methodology page</Link>.
        </p>
      </div>

      <div className="max-w-3xl space-y-4 border-t pt-8">
        <h3 className="text-xl font-semibold">GPU power spikes, ATX 3.x and 12V-2x6</h3>
        <p className="leading-7 text-muted-foreground">
          Graphics cards do not draw power evenly. For a few microseconds at a time they can pull well above their rated
          board power. The ATX 3.0 design guide tests power supplies against these spikes: up to 200% of GPU power for
          100 µs on units with a 12VHPWR or 12V-2x6 connector, and up to 150% on others. That is why the calculator shows
          a short spike estimate next to the recommended size.
        </p>
        <p className="leading-7 text-muted-foreground">
          You do not need a PSU rated for the spike figure. An ATX 3.x unit of the recommended size is built to ride through
          it. An older ATX 2.x unit is not tested for it and can shut down under a sudden load, so give it more margin or
          replace it when you move to a high-power card. If your card uses a 12V-2x6 plug, use a native cable from the PSU
          maker and push the connector in until it is fully seated.
        </p>
      </div>

      <div className="max-w-3xl space-y-4 border-t pt-8">
        <h3 className="text-xl font-semibold">Looking for the OuterVision PSU calculator?</h3>
        <p className="leading-7 text-muted-foreground">
          OuterVision was for years the PSU calculator most guides linked to. Its site no longer loads: the domain did not
          resolve when we checked on 6 December 2026. If an older guide sent you there, this page does the same job. You pick
          your exact CPU and GPU, see an allowance for every other part, add custom watts for anything unusual and check
          whether the PSU you already own is enough. We do not sell power supplies or push one brand.
        </p>
        <p className="leading-7 text-muted-foreground">
          Want the long version? The{' '}
          <Link href="/en/blog/how-much-psu-wattage-do-i-need" className="font-medium text-primary hover:underline">
            complete PSU wattage guide
          </Link>{' '}
          walks through headroom, connectors and replacing an old unit step by step.
        </p>
      </div>
    </section>
  );
}
