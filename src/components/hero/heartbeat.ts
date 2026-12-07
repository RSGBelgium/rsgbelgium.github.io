/**
 * A resting heartbeat: the rhythm the hero molecule's dots swell to.
 */

/** Resting heart rate. */
export const BPM = 62;

/** One beat in seconds. */
export const BEAT_PERIOD = 60 / BPM;

/**
 * The heartbeat envelope: a strong beat and a weaker one 30% of a period
 * later (lub-dub), each rising fast and decaying slowly.
 *
 * @param t - Time in seconds
 * @returns 0 (at rest) to 1 (the peak of the first beat)
 */
export function heartbeat(t: number): number {
  const phase = ((t % BEAT_PERIOD) + BEAT_PERIOD) % BEAT_PERIOD;
  const pulse = (at: number, amp: number, rise: number, tau: number) => {
    const x = phase - at;
    if (x < 0) return 0;
    if (x < rise) return amp * (x / rise);
    return amp * Math.exp(-(x - rise) / tau);
  };
  return Math.min(1, pulse(0, 1, 0.05, 0.22) + pulse(BEAT_PERIOD * 0.3, 0.55, 0.04, 0.18));
}
