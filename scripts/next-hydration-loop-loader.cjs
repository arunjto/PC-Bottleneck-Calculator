/**
 * Webpack loader that fixes a hydration render loop in Next.js 15.5.
 *
 * On first load Next's router calls useDeferredValue(value, initialValue) with
 * two identical values. The React build bundled with Next 15.5 still schedules
 * a deferred render for that, so while any page chunk is downloading React
 * restarts the whole-page render thousands of times. On a mid-range phone that
 * is seconds of blocked main thread.
 *
 * React fixed it by skipping the deferred render when both values are the same
 * (shipped with Next 16). This applies the same rule at the two call sites.
 * Delete this file and its rule in next.config.js after upgrading to Next 16.
 */
const CALL = /useDeferredValue\)?\((\w+(?:\.\w+)?), (resolvedPrefetchRsc)\)/g;

module.exports = function nextHydrationLoopLoader(source) {
  let replacements = 0;
  const output = source.replace(CALL, (match, value, initialValue) => {
    replacements += 1;
    return match.replace(
      `, ${initialValue})`,
      `, Object.is(${value}, ${initialValue}) ? undefined : ${initialValue})`
    );
  });

  if (replacements !== 1) {
    throw new Error(
      `next-hydration-loop-loader expected 1 useDeferredValue call in ${this.resourcePath}, found ${replacements}. ` +
        'Next.js has changed: check whether this workaround is still needed.'
    );
  }

  return output;
};
