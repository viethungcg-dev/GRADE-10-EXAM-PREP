export interface RetryHttpOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  onRetryWait?: (info: { attempt: number; delayMs: number; status: number }) => void;
  sleepFn?: (ms: number) => Promise<void>;
}

export function computeRetryDelayMs(
  retryAfterHeader: string | null | undefined,
  retryAfterBodySeconds: number | undefined,
  attempt: number,
  baseDelayMs = 1500,
  maxDelayMs = 7000
): number {
  const headerNum = retryAfterHeader ? Number(retryAfterHeader) : NaN;
  if (Number.isFinite(headerNum) && headerNum > 0) {
    return Math.min(Math.max(headerNum * 1000, 500), maxDelayMs);
  }
  if (typeof retryAfterBodySeconds === 'number' && retryAfterBodySeconds > 0) {
    return Math.min(Math.max(retryAfterBodySeconds * 1000, 500), maxDelayMs);
  }
  return Math.min(baseDelayMs * Math.pow(2, attempt - 1), maxDelayMs);
}

export async function fetchWith429Retry(
  fetcher: () => Promise<Response>,
  options: RetryHttpOptions = {}
): Promise<Response> {
  const maxRetries = options.maxRetries ?? 1;
  const baseDelayMs = options.baseDelayMs ?? 1500;
  const maxDelayMs = options.maxDelayMs ?? 7000;
  const wait = options.sleepFn ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));

  let attempt = 0;
  while (true) {
    const res = await fetcher();
    if (res.status !== 429 && res.status !== 503) {
      return res;
    }

    if (attempt >= maxRetries) {
      return res;
    }

    // Clone only to peek at optional retryAfterSeconds without consuming original body for final caller
    let bodyRetrySec: number | undefined;
    try {
      const cloned = res.clone();
      const body = (await cloned.json().catch(() => null)) as { retryAfterSeconds?: number } | null;
      if (body && typeof body.retryAfterSeconds === 'number') {
        bodyRetrySec = body.retryAfterSeconds;
      }
    } catch {
      // ignore body peek failures
    }

    attempt += 1;
    const delayMs = computeRetryDelayMs(
      res.headers?.get?.('Retry-After'),
      bodyRetrySec,
      attempt,
      baseDelayMs,
      maxDelayMs
    );
    options.onRetryWait?.({ attempt, delayMs, status: res.status });
    await wait(delayMs);
  }
}
