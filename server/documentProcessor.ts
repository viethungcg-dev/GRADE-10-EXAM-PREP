import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import mammoth from 'mammoth';
import { UploadedDocumentInfo } from '../src/types/app';
import { callGeminiMultimodalOcr, isGeminiConfigured } from './geminiClient';

export interface StoredDocument {
  info: UploadedDocumentInfo;
  rawText: string;
  chunks: string[];
}

interface ChunkUploadSession {
  uploadId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  category: 'sample_exam' | 'reference';
  totalChunks: number;
  receivedChunks: Set<number>;
  tempDir: string;
  createdAt: number;
}

const MAX_SESSION_BYTES = 200 * 1024 * 1024; // Honest 200 MB per-session disk/memory cap
const UPLOAD_ROOT = path.resolve(os.tmpdir(), 'gfl_grade10_uploads');

const storedDocuments = new Map<string, StoredDocument>();
const chunkSessions = new Map<string, ChunkUploadSession>();

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function safeResolveInUploadRoot(subPath: string): string {
  ensureDir(UPLOAD_ROOT);
  const resolved = path.resolve(UPLOAD_ROOT, subPath);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep) && resolved !== UPLOAD_ROOT) {
    throw new Error('Đường dẫn lưu trữ tạm không hợp lệ.');
  }
  return resolved;
}

export function sanitizeFileName(name: string): string {
  return path
    .basename(name || 'document')
    .replace(/[^a-zA-Z0-9._\-\u00C0-\u1EF9 ]/g, '_')
    .slice(0, 120);
}

export function detectMimeType(fileName: string, providedMime?: string): string {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.docx')
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (ext === '.md' || ext === '.txt') return 'text/plain';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return providedMime || 'application/octet-stream';
}

export function validateSupportedExtension(fileName: string): boolean {
  const ext = path.extname(fileName).toLowerCase();
  return ['.pdf', '.docx', '.jpg', '.jpeg', '.png', '.webp', '.md', '.txt'].includes(ext);
}

export function getTotalStoredBytes(): number {
  let total = 0;
  for (const doc of storedDocuments.values()) {
    total += doc.info.fileSize;
  }
  return total;
}

export function semanticChunkText(text: string, maxChunkSize = 1500): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    const clean = para.trim();
    if (!clean) continue;
    if (current.length + clean.length + 2 <= maxChunkSize) {
      current = current ? `${current}\n\n${clean}` : clean;
    } else {
      if (current) chunks.push(current);
      if (clean.length <= maxChunkSize) {
        current = clean;
      } else {
        for (let i = 0; i < clean.length; i += maxChunkSize) {
          chunks.push(clean.slice(i, i + maxChunkSize));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function analyzeExtractedDocument(
  fileName: string,
  text: string
): NonNullable<UploadedDocumentInfo['detectedAnalysis']> {
  const lower = text.toLowerCase();
  const hasSampleExamStructure =
    /cấu trúc|ma trận|40\s*câu|60\s*phút|question\s*1|phần\s*i|đọc\s*hiểu|viết\s*lại\s*câu/i.test(
      text
    );

  const detectedQuestionTypes: string[] = [];
  if (/phát\s*âm|underlined part|pronounced differently/i.test(text)) {
    detectedQuestionTypes.push('Phát âm (Pronunciation)');
  }
  if (/giao\s*tiếp|hội\s*thoại|meaningful exchange|arrangement of utterances/i.test(text)) {
    detectedQuestionTypes.push('Giao tiếp (Communication)');
  }
  if (/từ\s*vựng|ngữ\s*pháp|word\s*form|collocation|phrasal\s*verb|preposition/i.test(text)) {
    detectedQuestionTypes.push('Từ vựng & Ngữ pháp');
  }
  if (/thông\s*báo|quảng\s*cáo|announcement|advertisement/i.test(text)) {
    detectedQuestionTypes.push('Đọc điền từ quảng cáo/thông báo');
  }
  if (/cloze|đoạn\s*văn.*chủ\s*đề|numbered blanks/i.test(text)) {
    detectedQuestionTypes.push('Đọc điền từ theo chủ đề');
  }
  if (/đọc\s*hiểu|reading\s*comprehension|closest in meaning|opposite in meaning|main idea/i.test(text)) {
    detectedQuestionTypes.push('Đọc hiểu (Reading Comprehension)');
  }
  if (/viết\s*lại\s*câu|closest in meaning to|reported speech|conditional/i.test(text)) {
    detectedQuestionTypes.push('Viết lại câu giữ nguyên nghĩa');
  }
  if (/kết\s*hợp.*câu|best combines each pair/i.test(text)) {
    detectedQuestionTypes.push('Kết hợp hai câu đơn');
  }

  const topicCandidates = [
    'Local Community',
    'City Life',
    'Healthy Living for Teens',
    'Remembering the Past',
    'Our Experiences',
    'Vietnamese Lifestyle',
    'Natural Wonders',
    'Tourism',
    'World Englishes',
    'Planet Earth',
    'Electronic Devices',
    'Career Choices',
    'Global Success',
    'Environmental Protection',
  ];
  const detectedTopics = topicCandidates.filter((t) => lower.includes(t.toLowerCase()));

  const grammarCandidates = [
    'Present perfect',
    'Past continuous',
    'Double comparatives',
    'First conditional',
    'Reported speech',
    'Relative clauses',
    'Wish',
    'Phrasal verbs',
    'Quantifiers',
    'Modal verbs',
    'Adverbial clauses',
    'So/Such...that',
  ];
  const detectedGrammarPoints = grammarCandidates.filter((g) => lower.includes(g.toLowerCase()));

  const isThreeYearBank =
    /3\s*năm|2023|2024|2025|tuyển sinh.*202[3-6]|ngân hàng đề/i.test(text) &&
    /câu|question/i.test(text);

  const cognitiveEstimateVi =
    /16.*12.*12|40%.*30%.*30%|nhận biết.*thông hiểu.*vận dụng/i.test(text)
      ? 'Phát hiện ma trận 40% Nhận biết (16) – 30% Thông hiểu (12) – 30% Vận dụng (12).'
      : 'Phân bổ trình độ A2–B1 bám sát chuẩn đầu ra Tiếng Anh THCS.';

  const summaryVi = `Đã trích xuất ${text.length.toLocaleString('vi-VN')} ký tự từ "${fileName}"${
    detectedQuestionTypes.length > 0
      ? `, nhận diện ${detectedQuestionTypes.length} dạng bài trọng tâm`
      : ''
  }.`;

  return {
    hasSampleExamStructure,
    detectedQuestionTypes,
    detectedTopics,
    detectedGrammarPoints,
    cognitiveEstimateVi,
    summaryVi,
    isThreeYearBank,
  };
}

export async function extractTextFromBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  const ext = path.extname(fileName).toLowerCase();

  if (ext === '.md' || ext === '.txt' || mimeType === 'text/plain') {
    return buffer.toString('utf8');
  }

  if (ext === '.docx' || mimeType.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ buffer });
    return (result.value || '').trim();
  }

  if (ext === '.pdf' || mimeType === 'application/pdf') {
    const mod = (await import('pdf-parse')) as unknown as {
      PDFParse: new (opts: { data: Uint8Array | Buffer }) => {
        getText: () => Promise<{ text?: string }>;
        destroy?: () => Promise<void>;
      };
    };
    const parser = new mod.PDFParse({ data: buffer });
    let extracted = '';
    try {
      const res = await parser.getText();
      extracted = (res?.text || '').trim();
    } finally {
      await parser.destroy?.();
    }

    // Fallback to Gemini multimodal OCR if PDF is scanned / image-based
    if (extracted.length < 80 && buffer.length <= 15 * 1024 * 1024 && isGeminiConfigured()) {
      const ocrText = await callGeminiMultimodalOcr({
        buffer,
        mimeType: 'application/pdf',
        fileName,
      });
      if (ocrText.length > extracted.length) {
        return ocrText;
      }
    }
    return extracted;
  }

  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext) || mimeType.startsWith('image/')) {
    return await callGeminiMultimodalOcr({
      buffer,
      mimeType,
      fileName,
    });
  }

  throw new Error(`Định dạng tệp "${ext || mimeType}" chưa được hỗ trợ.`);
}

export async function processAndStoreDocument(params: {
  buffer: Buffer;
  fileName: string;
  mimeType?: string;
  category: 'sample_exam' | 'reference';
}): Promise<UploadedDocumentInfo> {
  const cleanName = sanitizeFileName(params.fileName);
  if (!validateSupportedExtension(cleanName)) {
    throw new Error('Chỉ hỗ trợ các định dạng: PDF, DOCX, JPG, JPEG, PNG, WEBP, MD, TXT.');
  }

  const nextTotal = getTotalStoredBytes() + params.buffer.length;
  if (nextTotal > MAX_SESSION_BYTES) {
    throw new Error(
      'Dung lượng tài liệu trong phiên đã vượt ngưỡng xử lý an toàn của máy chủ (200 MB). Vui lòng xóa bớt tệp cũ trước khi tải thêm.'
    );
  }

  const mimeType = detectMimeType(cleanName, params.mimeType);
  const rawText = await extractTextFromBuffer(params.buffer, cleanName, mimeType);
  if (!rawText || rawText.trim().length < 20) {
    throw new Error(
      `Không đọc được nội dung văn bản từ "${cleanName}". Nếu đây là ảnh/PDF scan, vui lòng kiểm tra GEMINI_API_KEY để kích hoạt OCR.`
    );
  }

  const chunks = semanticChunkText(rawText, 1500);
  const detectedAnalysis = analyzeExtractedDocument(cleanName, rawText);
  const id = `doc_${crypto.randomUUID()}`;

  const info: UploadedDocumentInfo = {
    id,
    fileName: cleanName,
    fileSize: params.buffer.length,
    mimeType,
    category: params.category,
    status: 'ready',
    progressPercent: 100,
    extractedCharCount: rawText.length,
    chunkCount: chunks.length,
    detectedAnalysis,
  };

  storedDocuments.set(id, { info, rawText, chunks });
  return info;
}

export function initChunkedUpload(params: {
  fileName: string;
  fileSize: number;
  mimeType?: string;
  category: 'sample_exam' | 'reference';
  totalChunks: number;
}): { uploadId: string } {
  const cleanName = sanitizeFileName(params.fileName);
  if (!validateSupportedExtension(cleanName)) {
    throw new Error('Định dạng tệp không được hỗ trợ.');
  }
  if (getTotalStoredBytes() + params.fileSize > MAX_SESSION_BYTES) {
    throw new Error(
      'Tổng dung lượng phiên vượt mức xử lý an toàn 200 MB trên máy chủ hiện tại.'
    );
  }

  const uploadId = crypto.randomUUID();
  const tempDir = safeResolveInUploadRoot(uploadId);
  ensureDir(tempDir);

  chunkSessions.set(uploadId, {
    uploadId,
    fileName: cleanName,
    fileSize: params.fileSize,
    mimeType: detectMimeType(cleanName, params.mimeType),
    category: params.category,
    totalChunks: params.totalChunks,
    receivedChunks: new Set<number>(),
    tempDir,
    createdAt: Date.now(),
  });

  return { uploadId };
}

export function appendUploadChunk(uploadId: string, chunkIndex: number, data: Buffer): void {
  const session = chunkSessions.get(uploadId);
  if (!session) {
    throw new Error('Phiên tải tệp không tồn tại hoặc đã hết hạn.');
  }
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= session.totalChunks) {
    throw new Error('Chỉ số phân mảnh tệp không hợp lệ.');
  }
  const chunkPath = path.resolve(session.tempDir, `chunk_${chunkIndex}.bin`);
  if (!chunkPath.startsWith(session.tempDir + path.sep)) {
    throw new Error('Đường dẫn phân mảnh không hợp lệ.');
  }
  fs.writeFileSync(chunkPath, data);
  session.receivedChunks.add(chunkIndex);
}

export async function completeChunkedUpload(uploadId: string): Promise<UploadedDocumentInfo> {
  const session = chunkSessions.get(uploadId);
  if (!session) {
    throw new Error('Phiên tải tệp không tồn tại.');
  }
  if (session.receivedChunks.size !== session.totalChunks) {
    throw new Error(
      `Thiếu dữ liệu phân mảnh (${session.receivedChunks.size}/${session.totalChunks}).`
    );
  }

  const buffers: Buffer[] = [];
  for (let i = 0; i < session.totalChunks; i++) {
    const chunkPath = path.resolve(session.tempDir, `chunk_${i}.bin`);
    buffers.push(fs.readFileSync(chunkPath));
  }
  const merged = Buffer.concat(buffers);

  try {
    fs.rmSync(session.tempDir, { recursive: true, force: true });
    chunkSessions.delete(uploadId);
  } catch {
    // Ignore cleanup warning
  }

  return await processAndStoreDocument({
    buffer: merged,
    fileName: session.fileName,
    mimeType: session.mimeType,
    category: session.category,
  });
}

export function listStoredDocuments(): UploadedDocumentInfo[] {
  return Array.from(storedDocuments.values()).map((d) => d.info);
}

export function deleteStoredDocument(docId: string): boolean {
  return storedDocuments.delete(docId);
}

export function clearAllStoredDocuments(): void {
  storedDocuments.clear();
  for (const session of chunkSessions.values()) {
    try {
      fs.rmSync(session.tempDir, { recursive: true, force: true });
    } catch {
      // Ignore
    }
  }
  chunkSessions.clear();
}

export function buildGroundedContextFromDocs(
  docIds: string[],
  maxTotalChars = 12000
): {
  contextText: string;
  hasThreeYearBank: boolean;
  sourceExcerpts: string[];
} {
  const targetDocs =
    docIds.length > 0
      ? docIds.map((id) => storedDocuments.get(id)).filter((d): d is StoredDocument => Boolean(d))
      : Array.from(storedDocuments.values());

  let contextText = '';
  let hasThreeYearBank = false;
  const sourceExcerpts: string[] = [];

  for (const doc of targetDocs) {
    if (doc.info.detectedAnalysis?.isThreeYearBank) {
      hasThreeYearBank = true;
    }
    const header = `\n--- TÀI LIỆU: ${doc.info.fileName} (${doc.info.category}) ---\n`;
    const sampleChunks = doc.chunks.slice(0, 4).join('\n...\n');
    const slice = (header + sampleChunks).slice(0, Math.max(1000, maxTotalChars - contextText.length));
    if (contextText.length + slice.length <= maxTotalChars) {
      contextText += slice;
      sourceExcerpts.push(doc.rawText.slice(0, 8000));
    }
  }

  return { contextText, hasThreeYearBank, sourceExcerpts };
}

export async function loadBundledHaiphongSampleDocs(): Promise<UploadedDocumentInfo[]> {
  const assetDir = path.resolve(process.cwd(), 'public/assets/aistudio');
  if (!fs.existsSync(assetDir)) {
    throw new Error('Không tìm thấy thư mục tài liệu mẫu mặc định.');
  }

  const files: Array<{ name: string; category: 'sample_exam' | 'reference' }> = [
    {
      name: '1._C_u_tr_c____thi_v_o_10_THPT_m_n_Ti_ng_Anh_36bb5f81.pdf',
      category: 'sample_exam',
    },
    {
      name: '2.____XU_T_KI_N_TH_C______I_TR__V_O_10__2__57298115.pdf',
      category: 'reference',
    },
    {
      name: '4._M_u_bi_n_so_n____tham_kh_o-TS_10-26-27_fb76bb19.pdf',
      category: 'sample_exam',
    },
  ];

  const existingNames = new Set(Array.from(storedDocuments.values()).map((d) => d.info.fileName));
  const results: UploadedDocumentInfo[] = [];

  for (const f of files) {
    const clean = sanitizeFileName(f.name);
    if (existingNames.has(clean)) {
      const existing = Array.from(storedDocuments.values()).find((d) => d.info.fileName === clean);
      if (existing) results.push(existing.info);
      continue;
    }
    const fullPath = path.resolve(assetDir, f.name);
    if (!fullPath.startsWith(assetDir + path.sep) || !fs.existsSync(fullPath)) continue;
    const buffer = fs.readFileSync(fullPath);
    const info = await processAndStoreDocument({
      buffer,
      fileName: clean,
      mimeType: 'application/pdf',
      category: f.category,
    });
    results.push(info);
  }

  return results;
}
