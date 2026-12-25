import {
  ExerciseTypeId,
  GeneratedQuizBundle,
  LessonData,
  QuizAnswerRecord,
  QuizResultReport,
  TeacherProfile,
  UploadedDocumentInfo,
} from '../types/app';
import { fetchWith429Retry } from './retryHelper';

const CHUNK_THRESHOLD_BYTES = 8 * 1024 * 1024; // 8 MB
const CHUNK_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB chunks

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Yêu cầu thất bại (Mã ${res.status}).`);
  }
  return data;
}

export async function fetchDocumentsList(): Promise<UploadedDocumentInfo[]> {
  const res = await fetch('/api/documents');
  const data = await parseJsonOrThrow<{ documents: UploadedDocumentInfo[] }>(res);
  return data.documents || [];
}

export async function uploadDocumentFile(
  file: File,
  category: 'sample_exam' | 'reference',
  onProgress: (percent: number, stage: 'uploading' | 'processing') => void
): Promise<UploadedDocumentInfo> {
  if (file.size <= CHUNK_THRESHOLD_BYTES) {
    onProgress(35, 'uploading');
    const createBody = () => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      return formData;
    };

    onProgress(65, 'processing');
    const res = await fetchWith429Retry(
      () =>
        fetch('/api/documents/upload', {
          method: 'POST',
          body: createBody(),
        }),
      { maxRetries: 1 }
    );
    const data = await parseJsonOrThrow<{ document: UploadedDocumentInfo }>(res);
    onProgress(100, 'processing');
    return data.document;
  }

  // Chunked upload for large files
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE_BYTES);
  const initRes = await fetch('/api/documents/upload-init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      category,
      totalChunks,
    }),
  });
  const { uploadId } = await parseJsonOrThrow<{ uploadId: string }>(initRes);

  for (let idx = 0; idx < totalChunks; idx++) {
    const start = idx * CHUNK_SIZE_BYTES;
    const end = Math.min(file.size, start + CHUNK_SIZE_BYTES);
    const slice = file.slice(start, end);
    const fd = new FormData();
    fd.append('uploadId', uploadId);
    fd.append('chunkIndex', String(idx));
    fd.append('chunk', slice, `${file.name}.part${idx}`);

    const chunkRes = await fetch('/api/documents/upload-chunk', {
      method: 'POST',
      body: fd,
    });
    await parseJsonOrThrow<{ ok: boolean }>(chunkRes);
    onProgress(Math.round(((idx + 1) / totalChunks) * 80), 'uploading');
  }

  onProgress(90, 'processing');
  const completeRes = await fetchWith429Retry(
    () =>
      fetch('/api/documents/upload-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId }),
      }),
    { maxRetries: 1 }
  );
  const data = await parseJsonOrThrow<{ document: UploadedDocumentInfo }>(completeRes);
  onProgress(100, 'processing');
  return data.document;
}

export async function loadBundledSampleDocuments(): Promise<UploadedDocumentInfo[]> {
  const res = await fetch('/api/documents/load-bundled-sample', { method: 'POST' });
  const data = await parseJsonOrThrow<{ documents: UploadedDocumentInfo[] }>(res);
  return data.documents || [];
}

export async function deleteUploadedDocument(docId: string): Promise<void> {
  const res = await fetch(`/api/documents/${encodeURIComponent(docId)}`, {
    method: 'DELETE',
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function clearSessionDocuments(): Promise<void> {
  const res = await fetch('/api/documents/clear', { method: 'POST' });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export type AiStatusCallback = (statusMessage: string) => void;

export async function requestAiLesson(
  topicItemId: string,
  onStatus?: AiStatusCallback
): Promise<LessonData> {
  const res = await fetchWith429Retry(
    () =>
      fetch('/api/ai/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicItemId }),
      }),
    {
      maxRetries: 2,
      onRetryWait: ({ delayMs }) => {
        onStatus?.(
          `Hệ thống AI đang điều phối lượt xử lý, tự động thử lại sau ${Math.ceil(delayMs / 1000)} giây...`
        );
      },
    }
  );
  const data = await parseJsonOrThrow<{ lesson: LessonData }>(res);
  return data.lesson;
}

export async function requestAiTopicExercises(
  topicItemId: string,
  referenceDocIds: string[],
  onStatus?: AiStatusCallback
): Promise<GeneratedQuizBundle> {
  const res = await fetchWith429Retry(
    () =>
      fetch('/api/ai/topic-exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicItemId, referenceDocIds }),
      }),
    {
      maxRetries: 2,
      onRetryWait: ({ delayMs }) => {
        onStatus?.(
          `Hệ thống AI đang điều phối lượt xử lý, tự động thử lại sau ${Math.ceil(delayMs / 1000)} giây...`
        );
      },
    }
  );
  const data = await parseJsonOrThrow<{ bundle: GeneratedQuizBundle }>(res);
  return data.bundle;
}

export async function requestAiExerciseByType(
  params: {
    typeId: ExerciseTypeId;
    textbookTopicId: string;
    referenceDocIds: string[];
    previouslyTestedGrammar?: string[];
  },
  onStatus?: AiStatusCallback
): Promise<GeneratedQuizBundle> {
  const res = await fetchWith429Retry(
    () =>
      fetch('/api/ai/exercise-type', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      }),
    {
      maxRetries: 2,
      onRetryWait: ({ delayMs }) => {
        onStatus?.(
          `Hệ thống AI đang điều phối lượt xử lý, tự động thử lại sau ${Math.ceil(delayMs / 1000)} giây...`
        );
      },
    }
  );
  const data = await parseJsonOrThrow<{ bundle: GeneratedQuizBundle }>(res);
  return data.bundle;
}

export async function requestAiPracticeExam(
  docIds: string[],
  onStatus?: AiStatusCallback
): Promise<GeneratedQuizBundle> {
  const res = await fetchWith429Retry(
    () =>
      fetch('/api/ai/exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docIds }),
      }),
    {
      maxRetries: 2,
      onRetryWait: ({ delayMs }) => {
        onStatus?.(
          `Hệ thống AI đang điều phối lượt xử lý, tự động thử lại sau ${Math.ceil(delayMs / 1000)} giây...`
        );
      },
    }
  );
  const data = await parseJsonOrThrow<{ bundle: GeneratedQuizBundle }>(res);
  return data.bundle;
}

function triggerPdfBlobDownload(
  blob: Blob,
  fallbackName: string,
  contentDisposition: string | null
): void {
  const match = contentDisposition?.match(/filename="([^"]+)"/i);
  const fileName = match?.[1] || fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function postPdfDownload(
  endpoint: string,
  payload: unknown,
  fallbackName: string
): Promise<void> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errData = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errData.error || `Không thể xuất tệp PDF (Mã ${res.status}).`);
  }
  const blob = await res.blob();
  triggerPdfBlobDownload(blob, fallbackName, res.headers.get('Content-Disposition'));
}

export async function downloadLessonPdf(
  lesson: LessonData,
  profile?: TeacherProfile | null
): Promise<void> {
  await postPdfDownload('/api/export/lesson-pdf', { lesson, profile }, 'bai_giang_5_buoc.pdf');
}

export async function downloadQuizBundlePdf(
  bundle: GeneratedQuizBundle,
  profile?: TeacherProfile | null
): Promise<void> {
  await postPdfDownload('/api/export/quiz-pdf', { bundle, profile }, 'de_va_dap_an.pdf');
}

export async function downloadResultReportPdf(params: {
  bundle: GeneratedQuizBundle;
  report: QuizResultReport;
  answers: Record<string, QuizAnswerRecord>;
  profile?: TeacherProfile | null;
}): Promise<void> {
  await postPdfDownload('/api/export/result-pdf', params, 'ket_qua_hoc_tap.pdf');
}
