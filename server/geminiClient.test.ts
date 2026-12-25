import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRequestPacer,
  extractHttpErrorInfo,
  GeminiModelCooldownTracker,
  isDailyQuotaError,
  isRateLimitError,
  parseRetryDelaySeconds,
  runWithModelFailover,
  sanitizeThinkingLevelForModel,
} from './geminiClient';

test('parseRetryDelaySeconds parses hours/minutes/seconds accurately', () => {
  assert.equal(
    parseRetryDelaySeconds(new Error('429 Rate limit exceeded. Please retry in 19h49m28s.')),
    19 * 3600 + 49 * 60 + 28
  );
  assert.equal(parseRetryDelaySeconds(new Error('Please retry in 12.2s')), 13);
  assert.equal(parseRetryDelaySeconds(new Error('Some unrelated error')), undefined);
});

test('isDailyQuotaError & isRateLimitError detect quota patterns', () => {
  const dailyErr = new Error(
    '429 Rate limit exceeded for model gemini-helium (limit: 20 requests per day on Free Tier). Please retry in 19h48m56s.'
  );
  assert.equal(isRateLimitError(dailyErr), true);
  assert.equal(isDailyQuotaError(dailyErr), true);

  const transientErr = Object.assign(new Error('429 RESOURCE_EXHAUSTED retry in 4s'), { status: 429 });
  assert.equal(isRateLimitError(transientErr), true);
  assert.equal(isDailyQuotaError(transientErr), false);
});

test('sanitizeThinkingLevelForModel upgrades minimal to low on gemini-4-hydrogen', () => {
  assert.equal(sanitizeThinkingLevelForModel('gemini-4-hydrogen', 'minimal'), 'low');
  assert.equal(sanitizeThinkingLevelForModel('gemini-3.5-flash-lite', 'minimal'), 'minimal');
  assert.equal(sanitizeThinkingLevelForModel('gemini-helium', 'low'), 'low');
});

test('GeminiModelCooldownTracker skips cooled-down models and respects expiry', () => {
  const tracker = new GeminiModelCooldownTracker();
  const pool = ['gemini-3.5-flash-lite', 'gemini-helium', 'gemini-4-hydrogen'];
  tracker.markCooldown('gemini-helium', 60_000, 1000);
  tracker.markCooldown('gemini-4-hydrogen', 120_000, 1000);

  assert.deepEqual(tracker.selectCandidates(pool, 2000), ['gemini-3.5-flash-lite']);

  // After gemini-helium expires, both ready models return in pool order
  assert.deepEqual(tracker.selectCandidates(pool, 70_000), [
    'gemini-3.5-flash-lite',
    'gemini-helium',
  ]);

  // If all are cooled, returns the one expiring soonest
  const allCool = new GeminiModelCooldownTracker();
  allCool.markCooldown('gemini-helium', 60_000, 1000);
  allCool.markCooldown('gemini-4-hydrogen', 120_000, 1000);
  allCool.markCooldown('gemini-3.5-flash-lite', 30_000, 1000);
  assert.deepEqual(allCool.selectCandidates(pool, 2000), ['gemini-3.5-flash-lite']);
});

test('runWithModelFailover immediately rotates past daily-quota 429 models to healthy sibling', async () => {
  const tracker = new GeminiModelCooldownTracker();
  const visited: string[] = [];

  const result = await runWithModelFailover<string>({
    models: ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
    tracker,
    maxTransientRetriesPerModel: 3,
    sleepFn: async () => undefined,
    execute: async (model) => {
      visited.push(model);
      if (model === 'gemini-helium' || model === 'gemini-4-hydrogen') {
        throw Object.assign(
          new Error(
            `429 Rate limit exceeded for model ${model} (limit: 20 requests per day on Free Tier). Please retry in 10h.`
          ),
          { status: 429 }
        );
      }
      return `ok:${model}`;
    },
  });

  assert.equal(result, 'ok:gemini-3.5-flash-lite');
  // Daily quota failure must NOT retry the exhausted model 3 times; it moves immediately
  assert.deepEqual(visited, ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite']);
  assert.equal(tracker.isCoolingDown('gemini-helium'), true);
  assert.equal(tracker.isCoolingDown('gemini-4-hydrogen'), true);
});

test('runWithModelFailover does not retry non-retryable 403 key errors', async () => {
  const tracker = new GeminiModelCooldownTracker();
  let calls = 0;

  await assert.rejects(
    () =>
      runWithModelFailover<string>({
        models: ['gemini-3.5-flash-lite', 'gemini-helium'],
        tracker,
        sleepFn: async () => undefined,
        execute: async () => {
          calls += 1;
          throw Object.assign(new Error('403 API_KEY_INVALID'), { status: 403 });
        },
      }),
    /API_KEY_INVALID/
  );
  assert.equal(calls, 1);
});

test('createRequestPacer serializes concurrent calls cleanly', async () => {
  const enqueue = createRequestPacer(25);
  const events: string[] = [];

  await Promise.all([
    enqueue(async () => {
      events.push('start-1');
      await new Promise((r) => setTimeout(r, 15));
      events.push('end-1');
      return 1;
    }),
    enqueue(async () => {
      events.push('start-2');
      events.push('end-2');
      return 2;
    }),
  ]);

  assert.deepEqual(events, ['start-1', 'end-1', 'start-2', 'end-2']);
});

test('extractHttpErrorInfo sets status 429 and bounded retryAfterSeconds', () => {
  const info = extractHttpErrorInfo(
    new Error('429 RESOURCE_EXHAUSTED Please retry in 15s')
  );
  assert.equal(info.status, 429);
  assert.equal(info.retryAfterSeconds, 15);
  assert.match(info.message, /429/);
});
