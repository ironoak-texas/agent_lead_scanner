import type { BrowserSpeed } from "@shared/types";

/** Delay range (ms) between page actions, per speed setting. Human-like and site-friendly. */
const DELAYS: Record<BrowserSpeed, [min: number, max: number]> = {
  careful: [4000, 8000],
  normal: [2000, 4000],
  fast: [1000, 2000],
};

export function pageDelay(speed: BrowserSpeed): number {
  const [min, max] = DELAYS[speed];
  return Math.round(min + Math.random() * (max - min));
}

/** Sleep that ends early when the signal aborts. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done, { once: true });
    function done() {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    }
  });
}
