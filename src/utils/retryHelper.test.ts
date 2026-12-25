import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRetryDelayMs, fetchWith429Retry } from './retryHelper';

test('computeRetryDelayMs prioritizes Retry-After header and caps delay', () => {
  assert.equal(computeRetryDelayMs('4', undefined, 1), 4000);
  assert.equal(computeRetryDelayMs('30', undefined, 1, 1500, 7000), 7000);
  assert.equal(computeRetryDelayMs(null, 3, 1), 3000);
  assert.equal(computeRetryDelayMs(null, undefined, 2, 1000, 7000), 2000);
});

test('fetchWith429Retry retries once on 429 and succeeds on second attempt', async () => {
  let calls = 0;
  const waits: number[] = [];

  const res = await fetchWith429Retry(
    async () => {
      calls += 1;
      if (calls === 1) {
        return new Response(
          JSON.stringify({ error: 'Rate limit', retryAfterSeconds: 2 }),
          { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '2' } }
        );
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
    {
      maxRetries: 2,
      sleepFn: async (ms) => {
        waits.push(ms);
      },
    }
  );

  assert.equal(calls, 2);
  assert.equal(res.status, 200);
  assert.deepEqual(waits, [2000]);
});

test('fetchWith429Retry returns last 429 response once retries are exhausted', async () => {
  let calls = 0;
  const res = await fetchWith429Retry(
    async () => {
      calls += 1;
      return new Response(JSON.stringify({ error: '429' }), { status: 429 });
    },
    {
      maxRetries: 1,
      sleepFn: async () => undefined,
    }
  );

  assert.equal(calls, 2);
  assert.equal(res.status, 429);
});
