import { GoogleGenAI } from '@google/genai';

export const VALID_GEMINI_MODEL_POOL = [
  'gemini-3.5-flash-lite',
  'gemini-helium',
  'gemini-4-hydrogen',
] as const;

export type ValidGeminiModel = (typeof VALID_GEMINI_MODEL_POOL)[number];

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Chưa cấu hình GEMINI_API_KEY hợp lệ trên máy chủ. Vui lòng thiết lập khóa trong phần Settings > Secrets.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractStatusCode(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const obj = err as { statusCode?: unknown; status?: unknown };
  if (typeof obj.statusCode === 'number') return obj.statusCode;
  if (typeof obj.status === 'number') return obj.status;
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : undefined;
}

export function isRateLimitError(err: unknown): boolean {
  const status = extractStatusCode(err);
  if (status === 429) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /RESOURCE_EXHAUSTED|RateLimitError|Rate limit exceeded|\b429\b/i.test(msg);
}

export function isDailyQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /requests per day|PerDay|daily limit|Please retry in \d+\s*[hm]/i.test(msg);
}

export function parseRetryDelaySeconds(err: unknown): number | undefined {
  const msg = err instanceof Error ? err.message : String(err);
  // Match phrases like "Please retry in 19h49m28s", "retry in 45s", "retry in 1m30s", "retryDelay":"12s"
  const hmsMatch = msg.match(
    /(?:retry in|retryDelay["']?\s*:\s*["']?)\s*(?:(\d+)h)?(?:(\d+)m)?(\d+(?:\.\d+)?)?s/i
  );
  if (hmsMatch && (hmsMatch[1] || hmsMatch[2] || hmsMatch[3])) {
    const hours = Number(hmsMatch[1] || 0);
    const mins = Number(hmsMatch[2] || 0);
    const secs = Number(hmsMatch[3] || 0);
    const total = Math.ceil(hours * 3600 + mins * 60 + secs);
    if (total > 0) return total;
  }
  return undefined;
}

export function isRetryableGeminiError(err: unknown): boolean {
  const status = extractStatusCode(err);
  if (status && [429, 500, 502, 503, 504].includes(status)) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED|timeout|fetch failed|ECONNRESET|ETIMEDOUT)\b/i.test(
    msg
  );
}

export class GeminiModelCooldownTracker {
  private readonly cooldownUntil = new Map<string, number>();

  markCooldown(model: string, durationMs: number, now = Date.now()): void {
    const target = now + Math.max(1000, durationMs);
    const existing = this.cooldownUntil.get(model) ?? 0;
    if (target > existing) {
      this.cooldownUntil.set(model, target);
    }
  }

  isCoolingDown(model: string, now = Date.now()): boolean {
    const until = this.cooldownUntil.get(model);
    if (!until) return false;
    if (until <= now) {
      this.cooldownUntil.delete(model);
      return false;
    }
    return true;
  }

  getRemainingSeconds(model: string, now = Date.now()): number {
    const until = this.cooldownUntil.get(model) ?? 0;
    return Math.max(0, Math.ceil((until - now) / 1000));
  }

  selectCandidates(pool: readonly string[], now = Date.now()): string[] {
    const ready: string[] = [];
    const cooling: Array<{ model: string; until: number }> = [];

    for (const model of pool) {
      const until = this.cooldownUntil.get(model) ?? 0;
      if (until <= now) {
        this.cooldownUntil.delete(model);
        ready.push(model);
      } else {
        cooling.push({ model, until });
      }
    }

    if (ready.length > 0) {
      return ready;
    }
    // If every model is cooling down, try the one whose cooldown expires soonest as last resort
    cooling.sort((a, b) => a.until - b.until);
    return cooling.slice(0, 1).map((c) => c.model);
  }

  clear(): void {
    this.cooldownUntil.clear();
  }
}

export function createRequestPacer(minIntervalMs: number) {
  let queueTail: Promise<void> = Promise.resolve();
  let lastCompletedAt = 0;

  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = async (): Promise<T> => {
      const now = Date.now();
      const waitMs = lastCompletedAt > 0 ? Math.max(0, minIntervalMs - (now - lastCompletedAt)) : 0;
      if (waitMs > 0) {
        await sleep(waitMs);
      }
      try {
        return await task();
      } finally {
        lastCompletedAt = Date.now();
      }
    };

    const resultPromise = queueTail.then(run, run);
    queueTail = resultPromise.then(
      () => undefined,
      () => undefined
    );
    return resultPromise;
  };
}

export const defaultModelTracker = new GeminiModelCooldownTracker();
const enqueueGeminiRequest = createRequestPacer(850);

export function getCandidateModelPool(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const base: string[] = [...VALID_GEMINI_MODEL_POOL];
  if (preferred && VALID_GEMINI_MODEL_POOL.includes(preferred as ValidGeminiModel)) {
    return [preferred, ...base.filter((m) => m !== preferred)];
  }
  return base;
}

export function sanitizeThinkingLevelForModel(
  model: string,
  level?: 'minimal' | 'low' | 'medium' | 'high'
): 'minimal' | 'low' | 'medium' | 'high' {
  const requested = level ?? 'low';
  // gemini-4-hydrogen does NOT support 'minimal' (returns 400); always use 'low'
  if (model === 'gemini-4-hydrogen' && requested === 'minimal') {
    return 'low';
  }
  return requested;
}

export function extractHttpErrorInfo(err: unknown): {
  status: number;
  message: string;
  retryAfterSeconds?: number;
} {
  const statusProp = extractStatusCode(err);
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (statusProp === 503 || /GEMINI_API_KEY/i.test(rawMessage)) {
    return {
      status: 503,
      message:
        'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra khóa trong Settings > Secrets.',
    };
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED|\b403\b|\b401\b/i.test(rawMessage)) {
    return {
      status: 403,
      message:
        'Khóa GEMINI_API_KEY không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại trong Settings > Secrets.',
    };
  }
  if (isRateLimitError(err)) {
    const parsedDelay = parseRetryDelaySeconds(err);
    const retryAfterSeconds = parsedDelay ? Math.min(Math.max(parsedDelay, 3), 60) : 8;
    const isDaily = isDailyQuotaError(err);
    return {
      status: 429,
      retryAfterSeconds,
      message: isDaily
        ? 'Các mô hình AI miễn phí đã chạm giới hạn lượt dùng trong ngày hoặc đang quá tải (429). Vui lòng thử lại sau ít phút hoặc nâng cấp khóa API trả phí trong Settings > Secrets.'
        : 'Hệ thống AI đang quá tải hoặc vượt hạn mức tạm thời (429). Vui lòng thử lại sau vài giây.',
    };
  }
  return {
    status: statusProp && statusProp >= 400 ? statusProp : 500,
    message: rawMessage || 'Lỗi kết nối dịch vụ AI.',
  };
}

export interface InteractionsClientLike {
  interactions: {
    create: (params: Record<string, unknown>) => Promise<{ output_text?: string }>;
  };
}

export async function runWithModelFailover<T>(options: {
  models?: readonly string[];
  tracker?: GeminiModelCooldownTracker;
  maxTransientRetriesPerModel?: number;
  sleepFn?: (ms: number) => Promise<void>;
  execute: (model: string) => Promise<T>;
}): Promise<T> {
  const tracker = options.tracker ?? defaultModelTracker;
  const pool = options.models ?? getCandidateModelPool();
  const candidates = tracker.selectCandidates(pool);
  const maxRetries = options.maxTransientRetriesPerModel ?? 2;
  const wait = options.sleepFn ?? sleep;

  let lastError: unknown;

  for (const model of candidates) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await options.execute(model);
      } catch (err) {
        lastError = err;
        const status = extractStatusCode(err);
        const rawMsg = err instanceof Error ? err.message : String(err);
        console.error(
          `[Gemini] model=${model} attempt=${attempt}/${maxRetries} status=${status ?? 'unknown'} msg=${rawMsg.slice(0, 220)}`
        );

        // Daily / hard quota exhausted on this model -> cool down and immediately rotate to next model!
        if (isRateLimitError(err) && isDailyQuotaError(err)) {
          const parsedSec = parseRetryDelaySeconds(err) ?? 900;
          // Cap cooldown at 15 min in memory so key updates or resets recover cleanly
          tracker.markCooldown(model, Math.min(parsedSec, 900) * 1000);
          break;
        }

        // Transient RPM rate limit -> cool down briefly and either retry or rotate
        if (isRateLimitError(err)) {
          const parsedSec = parseRetryDelaySeconds(err);
          const delayMs = parsedSec ? Math.min(parsedSec * 1000, 5000) : 1200 * attempt;
          if (attempt < maxRetries && candidates.length === 1) {
            await wait(delayMs + Math.floor(Math.random() * 300));
            continue;
          }
          tracker.markCooldown(model, Math.max(delayMs, 15_000));
          break;
        }

        // JSON syntax glitch or transient 5xx -> retry same model briefly, then rotate
        if ((err instanceof SyntaxError || isRetryableGeminiError(err)) && attempt < maxRetries) {
          await wait(600 * attempt + Math.floor(Math.random() * 250));
          continue;
        }

        if (isRetryableGeminiError(err) || err instanceof SyntaxError) {
          break;
        }

        // Non-retryable (400 invalid argument, 401/403 key error) -> throw immediately
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Không thể tạo dữ liệu hợp lệ từ Gemini AI.');
}

export async function callGeminiJson<T>(params: {
  systemInstruction: string;
  prompt: string;
  schema: Record<string, unknown>;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  maxAttempts?: number;
  clientOverride?: InteractionsClientLike;
}): Promise<T> {
  const ai = params.clientOverride ?? getGeminiClient();

  return enqueueGeminiRequest(() =>
    runWithModelFailover<T>({
      maxTransientRetriesPerModel: params.maxAttempts ?? 2,
      execute: async (model) => {
        const thinkingLevel = sanitizeThinkingLevelForModel(model, params.thinkingLevel ?? 'low');
        const interaction = await ai.interactions.create({
          model,
          system_instruction: params.systemInstruction,
          input: params.prompt,
          generation_config: {
            thinking_level: thinkingLevel,
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: params.schema,
          },
          store: false,
        });

        const rawText = (interaction.output_text ?? '').trim();
        if (!rawText) {
          throw new Error('Mô hình AI trả về dữ liệu rỗng.');
        }

        const cleaned = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();

        return JSON.parse(cleaned) as T;
      },
    })
  );
}

export async function callGeminiMultimodalOcr(params: {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  clientOverride?: InteractionsClientLike;
}): Promise<string> {
  const ai = params.clientOverride ?? getGeminiClient();
  const base64 = params.buffer.toString('base64');
  const blockType = params.mimeType === 'application/pdf' ? 'document' : 'image';

  return enqueueGeminiRequest(() =>
    runWithModelFailover<string>({
      maxTransientRetriesPerModel: 2,
      execute: async (model) => {
        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'Bạn là chuyên gia OCR tài liệu luyện thi Tiếng Anh vào lớp 10 (song ngữ Việt - Anh). Hãy trích xuất toàn bộ văn bản, bảng ma trận, câu hỏi, đánh dấu gạch chân bằng thẻ <u>...</u> nếu có, giữ nguyên cấu trúc đề thi.',
          input: [
            {
              type: blockType,
              mime_type: params.mimeType,
              data: base64,
            },
            {
              type: 'text',
              text: `Hãy đọc và trích xuất đầy đủ nội dung văn bản từ tệp "${params.fileName}". Chỉ trả về văn bản trích xuất sạch sẽ.`,
            },
          ],
          generation_config: {
            thinking_level: sanitizeThinkingLevelForModel(model, 'low'),
          },
          store: false,
        });

        return (interaction.output_text ?? '').trim();
      },
    })
  );
}
