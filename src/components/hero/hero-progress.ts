/**
 * How far the hero paper has risen: 0 at the top of the page, 1 once it has
 * landed. AlignmentPaper sets it from the scroll position; BeamShader reads
 * it to fade out the shade under the hero copy as the copy scrolls away.
 * Pages without the paper leave it at 0.
 */

type Listener = (progress: number) => void;

let current = 0;
const listeners = new Set<Listener>();

/**
 * Publishes a new progress to every subscriber.
 *
 * @param progress - 0..1
 */
export function setHeroProgress(progress: number): void {
  if (progress === current) return;
  current = progress;
  for (const listener of listeners) listener(progress);
}

/**
 * Calls `listener` with the current progress now and on every change.
 *
 * @returns A function that unsubscribes
 */
export function subscribeHeroProgress(listener: Listener): () => void {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}
