import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSampleLesson, SAMPLE_PRACTICE_EXAM_40 } from '../src/data/sampleSeeds';
import { calculateScoreReport } from '../src/utils/scoringAnalytics';
import {
  buildLessonPdf,
  buildQuizBundlePdf,
  buildResultReportPdf,
  sanitizePdfFilename,
  stripUnderlineTags,
} from './pdfGenerator';

async function extractPdfText(buf: Buffer): Promise<string> {
  const mod = (await import('pdf-parse')) as unknown as {
    PDFParse: new (opts: { data: Uint8Array | Buffer }) => {
      getText: () => Promise<{ text?: string }>;
      destroy?: () => Promise<void>;
    };
  };
  const parser = new mod.PDFParse({ data: buf });
  try {
    const res = await parser.getText();
    return res?.text || '';
  } finally {
    await parser.destroy?.();
  }
}

test('sanitizePdfFilename & stripUnderlineTags clean Vietnamese names and tags', () => {
  assert.equal(
    sanitizePdfFilename('Đề luyện thi vào lớp 10 (40 câu)!'),
    'de_luyen_thi_vao_lop_10_40_cau.pdf'
  );
  assert.equal(stripUnderlineTags('collect[u]ed[/u] and <u>watch</u>'), 'collected and watch');
});

test('buildLessonPdf creates valid Unicode Vietnamese + IPA PDF document', async () => {
  const lesson = buildSampleLesson('ph_ed');
  const buf = await buildLessonPdf(lesson, {
    teacherName: 'Cô Nguyễn Thu Hà',
    schoolName: 'THCS Lê Quý Đôn',
  });

  assert.equal(buf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.ok(buf.length > 5000);

  const text = await extractPdfText(buf);
  assert.match(text, /A GIFT FROM LEADERS/);
  assert.match(text, /Cô Nguyễn Thu Hà/);
  assert.match(text, /THCS Lê Quý Đôn/);
  assert.match(text, /BƯỚC 1\./);
  assert.match(text, /BƯỚC 5\./);
});

test('buildQuizBundlePdf creates valid 40-question exam + answer key PDF without raw underline tags', async () => {
  const buf = await buildQuizBundlePdf(SAMPLE_PRACTICE_EXAM_40, {
    teacherName: 'Thầy Minh Đức',
    schoolName: 'THCS Trần Phú',
  });

  assert.equal(buf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.ok(buf.length > 10000);

  const text = await extractPdfText(buf);
  assert.match(text, /A GIFT FROM LEADERS/);
  assert.match(text, /PHẦN I\. ĐỀ BÀI TRẮC NGHIỆM/);
  assert.match(text, /PHẦN II\. ĐÁP ÁN & GIẢI THÍCH CHI TIẾT/);
  assert.match(text, /Question 40:/);
  assert.equal(text.includes('[u]'), false);
  assert.equal(text.includes('[/u]'), false);
});

test('buildResultReportPdf creates valid learning report PDF with personalized recommendations', async () => {
  const q1 = SAMPLE_PRACTICE_EXAM_40.questions[0];
  const wrongIdx = (q1.correctIndex + 1) % 4;
  const answers = {
    [q1.id]: {
      questionId: q1.id,
      questionNumber: q1.number,
      firstSelectedIndex: wrongIdx,
      isCorrect: false,
      answeredAt: Date.now(),
    },
  };
  const report = calculateScoreReport(SAMPLE_PRACTICE_EXAM_40, answers, 420, false);
  const buf = await buildResultReportPdf({
    bundle: SAMPLE_PRACTICE_EXAM_40,
    report,
    answers,
    profile: {
      teacherName: 'Cô Lan Anh',
      schoolName: 'THCS Hồng Bàng',
      updatedAt: new Date().toISOString(),
    },
  });

  assert.equal(buf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.ok(buf.length > 8000);

  const text = await extractPdfText(buf);
  assert.match(text, /A GIFT FROM LEADERS/);
  assert.match(text, /ĐỀ XUẤT HỌC TẬP CÁ NHÂN HÓA/);
  assert.match(text, /RÀ SOÁT/);
  assert.match(text, /Cô Lan Anh/);
});
