import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  appendUploadChunk,
  clearAllStoredDocuments,
  completeChunkedUpload,
  deleteStoredDocument,
  initChunkedUpload,
  listStoredDocuments,
  loadBundledHaiphongSampleDocs,
  processAndStoreDocument,
} from './server/documentProcessor';
import {
  generateExerciseTypeWithAI,
  generateLessonWithAI,
  generatePracticeExamWithAI,
  generateTopicExercisesWithAI,
} from './server/aiGenerators';
import { extractHttpErrorInfo, isGeminiConfigured } from './server/geminiClient';
import {
  buildLessonPdf,
  buildQuizBundlePdf,
  buildResultReportPdf,
  sanitizePdfFilename,
} from './server/pdfGenerator';
import { ExerciseTypeId } from './src/types/app';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const app = express();

app.use(express.json({ limit: '25mb' }));

// Memory multer for standard direct uploads up to 50MB; larger files use chunked upload API
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function sendHttpError(res: express.Response, err: unknown): void {
  const info = extractHttpErrorInfo(err);
  if (info.status === 429 && info.retryAfterSeconds) {
    res.setHeader('Retry-After', String(info.retryAfterSeconds));
  }
  res.status(info.status).json({
    error: info.message,
    retryAfterSeconds: info.retryAfterSeconds,
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: isGeminiConfigured(),
    documentsCount: listStoredDocuments().length,
  });
});

// Document Management Routes
app.get('/api/documents', (_req, res) => {
  res.json({ documents: listStoredDocuments() });
});

app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Không nhận được tệp tải lên.' });
      return;
    }
    const category = req.body?.category === 'sample_exam' ? 'sample_exam' : 'reference';
    const doc = await processAndStoreDocument({
      buffer: req.file.buffer,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      category,
    });
    res.json({ document: doc });
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/documents/upload-init', (req, res) => {
  try {
    const { fileName, fileSize, mimeType, category, totalChunks } = req.body || {};
    if (!fileName || typeof fileSize !== 'number' || typeof totalChunks !== 'number') {
      res.status(400).json({ error: 'Thiếu thông tin khởi tạo phiên tải tệp.' });
      return;
    }
    const session = initChunkedUpload({
      fileName,
      fileSize,
      mimeType,
      category: category === 'sample_exam' ? 'sample_exam' : 'reference',
      totalChunks,
    });
    res.json(session);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Không thể khởi tạo tải lên.' });
  }
});

app.post('/api/documents/upload-chunk', upload.single('chunk'), (req, res) => {
  try {
    const uploadId = String(req.body?.uploadId || '');
    const chunkIndex = Number(req.body?.chunkIndex);
    if (!req.file || !uploadId || Number.isNaN(chunkIndex)) {
      res.status(400).json({ error: 'Thiếu phân mảnh tệp hợp lệ.' });
      return;
    }
    appendUploadChunk(uploadId, chunkIndex, req.file.buffer);
    res.json({ ok: true, chunkIndex });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi nhận phân mảnh tệp.' });
  }
});

app.post('/api/documents/upload-complete', async (req, res) => {
  try {
    const uploadId = String(req.body?.uploadId || '');
    if (!uploadId) {
      res.status(400).json({ error: 'Thiếu mã phiên tải tệp.' });
      return;
    }
    const doc = await completeChunkedUpload(uploadId);
    res.json({ document: doc });
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/documents/load-bundled-sample', async (_req, res) => {
  try {
    const docs = await loadBundledHaiphongSampleDocs();
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Không thể nạp bộ tài liệu cấu trúc mẫu.',
    });
  }
});

app.delete('/api/documents/:id', (req, res) => {
  const deleted = deleteStoredDocument(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu để xóa.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/documents/clear', (_req, res) => {
  clearAllStoredDocuments();
  res.json({ ok: true });
});

// AI Generation Routes (Server-side only @google/genai)
app.post('/api/ai/lesson', async (req, res) => {
  try {
    const topicItemId = String(req.body?.topicItemId || '').trim();
    if (!topicItemId) {
      res.status(400).json({ error: 'Vui lòng chọn nội dung kiến thức cụ thể.' });
      return;
    }
    const lesson = await generateLessonWithAI(topicItemId);
    res.json({ lesson });
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/ai/topic-exercises', async (req, res) => {
  try {
    const topicItemId = String(req.body?.topicItemId || '').trim();
    const referenceDocIds = Array.isArray(req.body?.referenceDocIds)
      ? req.body.referenceDocIds.map(String)
      : [];
    if (!topicItemId) {
      res.status(400).json({ error: 'Vui lòng chọn chuyên đề cần tạo bài tập.' });
      return;
    }
    const bundle = await generateTopicExercisesWithAI(topicItemId, referenceDocIds);
    res.json({ bundle });
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/ai/exercise-type', async (req, res) => {
  try {
    const typeId = String(req.body?.typeId || '').trim() as ExerciseTypeId;
    const textbookTopicId = String(req.body?.textbookTopicId || '').trim();
    const referenceDocIds = Array.isArray(req.body?.referenceDocIds)
      ? req.body.referenceDocIds.map(String)
      : [];
    const previouslyTestedGrammar = Array.isArray(req.body?.previouslyTestedGrammar)
      ? req.body.previouslyTestedGrammar.map(String)
      : [];

    if (!typeId || !textbookTopicId) {
      res.status(400).json({ error: 'Vui lòng chọn đủ dạng bài tập và chủ đề SGK.' });
      return;
    }

    const bundle = await generateExerciseTypeWithAI({
      typeId,
      textbookTopicId,
      referenceDocIds,
      previouslyTestedGrammar,
    });
    res.json({ bundle });
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/ai/exam', async (req, res) => {
  try {
    const docIds = Array.isArray(req.body?.docIds) ? req.body.docIds.map(String) : [];
    const bundle = await generatePracticeExamWithAI(docIds);
    res.json({ bundle });
  } catch (err) {
    sendHttpError(res, err);
  }
});

// Professional PDF Export Routes (Unicode Vietnamese + IPA via NotoSans)
function sendPdfResponse(res: express.Response, pdfBuffer: Buffer, rawName: string): void {
  const filename = sanitizePdfFilename(rawName);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', String(pdfBuffer.length));
  res.send(pdfBuffer);
}

app.post('/api/export/lesson-pdf', async (req, res) => {
  try {
    const { lesson, profile } = req.body || {};
    if (!lesson || !lesson.titleVi || !lesson.step1LeadIn) {
      res.status(400).json({ error: 'Thiếu dữ liệu bài giảng hợp lệ để xuất PDF.' });
      return;
    }
    const pdfBuffer = await buildLessonPdf(lesson, profile);
    sendPdfResponse(res, pdfBuffer, `bai_giang_${lesson.titleEn || lesson.topicItemId}`);
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/export/quiz-pdf', async (req, res) => {
  try {
    const { bundle, profile } = req.body || {};
    if (!bundle || !Array.isArray(bundle.questions) || bundle.questions.length === 0) {
      res.status(400).json({ error: 'Thiếu bộ câu hỏi/đề thi hợp lệ để xuất PDF.' });
      return;
    }
    const pdfBuffer = await buildQuizBundlePdf(bundle, profile);
    sendPdfResponse(res, pdfBuffer, `de_luyen_tap_${bundle.title || bundle.mode}`);
  } catch (err) {
    sendHttpError(res, err);
  }
});

app.post('/api/export/result-pdf', async (req, res) => {
  try {
    const { bundle, report, answers, profile } = req.body || {};
    if (!bundle || !report || typeof report.scoreTenScale !== 'number') {
      res.status(400).json({ error: 'Thiếu dữ liệu kết quả học tập hợp lệ để xuất PDF.' });
      return;
    }
    const pdfBuffer = await buildResultReportPdf({
      bundle,
      report,
      answers: answers || {},
      profile,
    });
    sendPdfResponse(res, pdfBuffer, `ket_qua_hoc_tap_${report.title || bundle.mode}`);
  } catch (err) {
    sendHttpError(res, err);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve('dist/index.html'));
  if (isProd) {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
