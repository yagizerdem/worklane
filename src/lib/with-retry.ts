export interface RetryContext {
  attempt: number;
  signal?: AbortSignal;
}

export interface RetryOptions {
  retries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  factor?: number;
  jitter?: boolean;
  signal?: AbortSignal;
  shouldRetry?: (error: unknown, attempt: number) => boolean | Promise<boolean>;
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
}

const defaultRetryOptions = {
  retries: 3,
  initialDelayMs: 500,
  maxDelayMs: 10_000,
  factor: 2,
  jitter: true,
  shouldRetry: () => true,
} satisfies RetryOptions;

export function getBackoffDelay(
  attempt: number,
  {
    initialDelayMs = defaultRetryOptions.initialDelayMs,
    maxDelayMs = defaultRetryOptions.maxDelayMs,
    factor = defaultRetryOptions.factor,
    jitter = defaultRetryOptions.jitter,
  }: Pick<
    RetryOptions,
    "initialDelayMs" | "maxDelayMs" | "factor" | "jitter"
  > = {},
): number {
  const delay = Math.min(maxDelayMs, initialDelayMs * factor ** (attempt - 1));
  return jitter ? Math.round(Math.random() * delay) : delay;
}

function sleep(delayMs: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);

    const timeout = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);

    function onAbort() {
      clearTimeout(timeout);
      reject(signal?.reason);
    }

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function withRetry<T>(
  operation: (context: RetryContext) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    retries = defaultRetryOptions.retries,
    shouldRetry = defaultRetryOptions.shouldRetry,
    onRetry,
    signal,
    ...backoff
  } = options;

  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();

    try {
      return await operation({ attempt, signal });
    } catch (error) {
      if (attempt > retries || !(await shouldRetry(error, attempt))) {
        throw error;
      }

      const delayMs = getBackoffDelay(attempt, backoff);
      onRetry?.(error, attempt, delayMs);
      await sleep(delayMs, signal);
    }
  }
}
