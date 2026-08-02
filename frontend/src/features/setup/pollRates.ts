/** Poll intervals offered on Setup, mirroring the backend's clamp range. */
export const POLL_INTERVALS_MS = [20, 50, 80, 100, 200, 250, 500, 1000, 2000, 5000] as const;

export const DEFAULT_POLL_MS = 80;

export function pollLabel(intervalMs: number): string {
  const hz = 1000 / intervalMs;
  const rate = hz >= 10 ? hz.toFixed(0) : hz.toFixed(1);
  return `${intervalMs} ms · ${rate} Hz`;
}
