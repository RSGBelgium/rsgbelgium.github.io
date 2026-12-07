/**
 * Runs `start` once the page has loaded and the browser is idle, so the
 * hero's WebGL never competes with the page itself.
 *
 * @returns A function that cancels it if it hasn't run yet
 */
export function afterLoad(start: () => void): () => void {
  // Safari has no requestIdleCallback
  const hasIdle = typeof window.requestIdleCallback === "function";
  let cancelled = false;
  let idle = 0;
  const run = () => {
    if (cancelled) return;
    idle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 600 })
      : window.setTimeout(start, 0);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", run);
    if (hasIdle) window.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}
