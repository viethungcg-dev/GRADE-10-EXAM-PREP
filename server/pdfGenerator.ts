import fs from 'fs';
import PDFDocument from 'pdfkit';
import {
  GeneratedQuizBundle,
  LessonData,
  QuestionItem,
  QuizAnswerRecord,
  QuizResultReport,
  ReadingPassage,
  TeacherProfile,
} from '../src/types/app';
import {
  COGNITIVE_LABELS_VI,
  formatSecondsToClock,
  parseSafeUnderlineTokens,
  STRAND_LABELS_VI,
} from '../src/utils/scoringAnalytics';

export interface PdfProfileInfo {
  teacherName?: string;
  schoolName?: string;
}

const FONT_CANDIDATES = {
  regular: [
    '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  ],
  bold: [
    '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  ],
  italic: [
    '/usr/share/fonts/truetype/noto/NotoSans-Italic.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  ],
  boldItalic: [
    '/usr/share/fonts/truetype/noto/NotoSans-BoldItalic.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  ],
  mono: [
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
  ],
};

function resolveFont(paths: string[]): string {
  for (const p of paths) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Không tìm thấy bộ phông chữ Unicode hỗ trợ tiếng Việt trên máy chủ.');
}

const COLORS = {
  navy: '#102343',
  navyLight: '#1B3868',
  body: '#1E293B',
  muted: '#64748B',
  border: '#CBD5E1',
  borderLight: '#E2E8F0',
  surface: '#F8FAFC',
  tintBlue: '#EFF6FF',
  green: '#15803D',
  greenBg: '#F0FDF4',
  red: '#B91C1C',
  redBg: '#FEF2F2',
  white: '#FFFFFF',
};

const PAGE_MARGIN_X = 44;
const PAGE_MARGIN_TOP = 46;
const PAGE_MARGIN_BOTTOM = 44;

export function sanitizePdfFilename(raw: string, fallback = 'tai_lieu_tieng_anh_10'): string {
  const ascii = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
    .slice(0, 72);
  return `${ascii || fallback}.pdf`;
}

export function formatDateVi(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString('vi-VN');
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function stripUnderlineTags(text: string): string {
  return (text || '').replace(/<\/?u>|\[u\]|\[\/u\]/gi, '');
}

function createConfiguredDoc(): {
  doc: PDFKit.PDFDocument;
  getBufferPromise: () => Promise<Buffer>;
  contentWidth: number;
} {
  const regular = resolveFont(FONT_CANDIDATES.regular);
  const bold = resolveFont(FONT_CANDIDATES.bold);
  const italic = resolveFont(FONT_CANDIDATES.italic);
  const boldItalic = resolveFont(FONT_CANDIDATES.boldItalic);
  const mono = resolveFont(FONT_CANDIDATES.mono);

  const doc = new PDFDocument({
    size: 'A4',
    margins: {
      top: PAGE_MARGIN_TOP,
      bottom: PAGE_MARGIN_BOTTOM,
      left: PAGE_MARGIN_X,
      right: PAGE_MARGIN_X,
    },
    bufferPages: true,
    info: {
      Creator: 'A GIFT FROM LEADERS',
      Author: 'A GIFT FROM LEADERS',
    },
  });

  doc.registerFont('ViRegular', regular);
  doc.registerFont('ViBold', bold);
  doc.registerFont('ViItalic', italic);
  doc.registerFont('ViBoldItalic', boldItalic);
  doc.registerFont('ViMono', mono);
  doc.font('ViRegular');

  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  const bufferPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const contentWidth = doc.page.width - PAGE_MARGIN_X * 2;
  return { doc, getBufferPromise: () => bufferPromise, contentWidth };
}

function remainingHeight(doc: PDFKit.PDFDocument): number {
  return doc.page.height - doc.page.margins.bottom - doc.y;
}

function ensureSpace(doc: PDFKit.PDFDocument, neededHeight: number): void {
  if (remainingHeight(doc) < neededHeight) {
    doc.addPage();
  }
}

function stampFooters(doc: PDFKit.PDFDocument, docLabel: string): void {
  const range = doc.bufferedPageRange();
  const total = range.count;
  for (let i = range.start; i < range.start + total; i++) {
    doc.switchToPage(i);
    const prevBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const footerY = doc.page.height - 30;
    const width = doc.page.width - PAGE_MARGIN_X * 2;

    doc
      .save()
      .moveTo(PAGE_MARGIN_X, footerY - 6)
      .lineTo(PAGE_MARGIN_X + width, footerY - 6)
      .lineWidth(0.5)
      .strokeColor(COLORS.borderLight)
      .stroke()
      .restore();

    doc.font('ViRegular').fontSize(8).fillColor(COLORS.muted);
    doc.text(`A GIFT FROM LEADERS · ${docLabel}`, PAGE_MARGIN_X, footerY, {
      width: width * 0.72,
      lineBreak: false,
    });
    doc.text(`Trang ${i + 1} / ${total}`, PAGE_MARGIN_X, footerY, {
      width,
      align: 'right',
      lineBreak: false,
    });

    doc.page.margins.bottom = prevBottom;
  }
}

function drawDocumentBanner(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  params: {
    kicker: string;
    title: string;
    subtitle?: string;
    profile?: PdfProfileInfo | TeacherProfile | null;
    dateStr?: string;
  }
): void {
  const startY = doc.y;
  // Institutional header bar
  doc
    .save()
    .rect(PAGE_MARGIN_X, startY, contentWidth, 24)
    .fill(COLORS.navy)
    .restore();

  doc
    .font('ViBold')
    .fontSize(9.5)
    .fillColor(COLORS.white)
    .text('A GIFT FROM LEADERS', PAGE_MARGIN_X, startY + 6.5, {
      width: contentWidth,
      align: 'center',
      characterSpacing: 1.5,
    });

  doc.y = startY + 34;

  // Kicker
  doc
    .font('ViBold')
    .fontSize(8.5)
    .fillColor(COLORS.navyLight)
    .text(params.kicker.toUpperCase(), PAGE_MARGIN_X, doc.y, {
      width: contentWidth,
    });
  doc.moveDown(0.2);

  // Main Title
  doc
    .font('ViBold')
    .fontSize(15.5)
    .fillColor(COLORS.navy)
    .text(params.title, PAGE_MARGIN_X, doc.y, {
      width: contentWidth,
      lineGap: 2,
    });

  if (params.subtitle) {
    doc.moveDown(0.15);
    doc
      .font('ViRegular')
      .fontSize(9.5)
      .fillColor(COLORS.muted)
      .text(params.subtitle, PAGE_MARGIN_X, doc.y, {
        width: contentWidth,
      });
  }

  // Metadata bar (Teacher, School, Date)
  const metaParts: string[] = [];
  if (params.profile?.schoolName?.trim()) {
    metaParts.push(`Đơn vị: ${params.profile.schoolName.trim()}`);
  }
  if (params.profile?.teacherName?.trim()) {
    metaParts.push(`Giáo viên: ${params.profile.teacherName.trim()}`);
  }
  metaParts.push(`Ngày xuất: ${params.dateStr || formatDateVi()}`);

  doc.moveDown(0.35);
  const metaY = doc.y;
  doc
    .save()
    .rect(PAGE_MARGIN_X, metaY, contentWidth, 22)
    .fill(COLORS.surface)
    .strokeColor(COLORS.borderLight)
    .lineWidth(0.75)
    .stroke()
    .restore();

  doc
    .font('ViRegular')
    .fontSize(8.5)
    .fillColor(COLORS.body)
    .text(metaParts.join('   |   '), PAGE_MARGIN_X + 8, metaY + 6, {
      width: contentWidth - 16,
    });

  doc.y = metaY + 32;
}

function drawSectionHeading(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  title: string,
  accentColor = COLORS.navy
): void {
  ensureSpace(doc, 42);
  const y = doc.y + 4;
  doc
    .save()
    .rect(PAGE_MARGIN_X, y, contentWidth, 22)
    .fill(COLORS.tintBlue)
    .restore();
  doc
    .save()
    .rect(PAGE_MARGIN_X, y, 4, 22)
    .fill(accentColor)
    .restore();

  doc
    .font('ViBold')
    .fontSize(10.5)
    .fillColor(accentColor)
    .text(title, PAGE_MARGIN_X + 11, y + 5, {
      width: contentWidth - 16,
    });

  doc.y = y + 28;
}

function drawRichLine(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  width: number,
  options: { fontSize?: number; color?: string; bold?: boolean; lineGap?: number } = {}
): void {
  const fontSize = options.fontSize ?? 9.5;
  const color = options.color ?? COLORS.body;
  const lineGap = options.lineGap ?? 2;
  const tokens = parseSafeUnderlineTokens(text || '');

  doc.font(options.bold ? 'ViBold' : 'ViRegular').fontSize(fontSize).fillColor(color);

  if (tokens.length === 1 && !tokens[0].underlined) {
    doc.text(tokens[0].text, x, doc.y, { width, lineGap });
    return;
  }

  tokens.forEach((seg, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === tokens.length - 1;
    if (isFirst) {
      doc.text(seg.text, x, doc.y, {
        width,
        lineGap,
        underline: seg.underlined,
        continued: !isLast,
      });
    } else {
      doc.text(seg.text, {
        width,
        lineGap,
        underline: seg.underlined,
        continued: !isLast,
      });
    }
  });
}

function drawCalloutBox(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  title: string,
  lines: string[],
  style: { fill?: string; border?: string; titleColor?: string } = {}
): void {
  const fill = style.fill ?? COLORS.surface;
  const border = style.border ?? COLORS.borderLight;
  const titleColor = style.titleColor ?? COLORS.navy;
  const pad = 10;
  const innerW = contentWidth - pad * 2;

  doc.font('ViBold').fontSize(9.5);
  let totalH = pad + (title ? doc.heightOfString(title, { width: innerW }) + 4 : 0);
  doc.font('ViRegular').fontSize(9);
  for (const line of lines) {
    totalH += doc.heightOfString(stripUnderlineTags(line), { width: innerW, lineGap: 2 }) + 3;
  }
  totalH += pad;

  ensureSpace(doc, Math.min(totalH + 8, 220));
  const boxY = doc.y;

  // Draw background/border on single page when it fits cleanly
  if (totalH <= remainingHeight(doc)) {
    doc
      .save()
      .roundedRect(PAGE_MARGIN_X, boxY, contentWidth, totalH, 4)
      .fillAndStroke(fill, border)
      .restore();
  }

  doc.y = boxY + pad;
  if (title) {
    doc.font('ViBold').fontSize(9.5).fillColor(titleColor).text(title, PAGE_MARGIN_X + pad, doc.y, {
      width: innerW,
    });
    doc.moveDown(0.2);
  }
  for (const line of lines) {
    drawRichLine(doc, line, PAGE_MARGIN_X + pad, innerW, { fontSize: 9, color: COLORS.body });
    doc.y += 2;
  }
  doc.y = Math.max(doc.y + 4, boxY + totalH + 6);
}

function drawTable(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  headers: string[],
  rows: string[][],
  colFractions: number[]
): void {
  const colWidths = colFractions.map((f) => Math.floor(f * contentWidth));
  const diff = contentWidth - colWidths.reduce((a, b) => a + b, 0);
  colWidths[colWidths.length - 1] += diff;
  const cellPadX = 6;
  const cellPadY = 5;

  const drawHeaderRow = () => {
    doc.font('ViBold').fontSize(8.5);
    let maxH = 0;
    headers.forEach((h, idx) => {
      const hHeight = doc.heightOfString(h, { width: colWidths[idx] - cellPadX * 2 });
      if (hHeight > maxH) maxH = hHeight;
    });
    const rowH = maxH + cellPadY * 2;
    ensureSpace(doc, rowH + 22);
    const y = doc.y;
    let x = PAGE_MARGIN_X;
    headers.forEach((h, idx) => {
      doc
        .save()
        .rect(x, y, colWidths[idx], rowH)
        .fillAndStroke(COLORS.navy, COLORS.navy)
        .restore();
      doc
        .font('ViBold')
        .fontSize(8.5)
        .fillColor(COLORS.white)
        .text(h, x + cellPadX, y + cellPadY, {
          width: colWidths[idx] - cellPadX * 2,
        });
      x += colWidths[idx];
    });
    doc.y = y + rowH;
  };

  drawHeaderRow();

  rows.forEach((row, rIdx) => {
    doc.font('ViRegular').fontSize(8.5);
    let maxH = 0;
    row.forEach((cell, cIdx) => {
      const h = doc.heightOfString(stripUnderlineTags(cell || ''), {
        width: colWidths[cIdx] - cellPadX * 2,
        lineGap: 1.5,
      });
      if (h > maxH) maxH = h;
    });
    const rowH = Math.max(20, maxH + cellPadY * 2);

    if (remainingHeight(doc) < rowH + 6) {
      doc.addPage();
      drawHeaderRow();
    }

    const y = doc.y;
    let x = PAGE_MARGIN_X;
    const bg = rIdx % 2 === 1 ? COLORS.surface : COLORS.white;
    row.forEach((cell, cIdx) => {
      doc
        .save()
        .rect(x, y, colWidths[cIdx], rowH)
        .fillAndStroke(bg, COLORS.borderLight)
        .restore();
      doc
        .font(cIdx === 0 ? 'ViBold' : 'ViRegular')
        .fontSize(8.5)
        .fillColor(COLORS.body)
        .text(stripUnderlineTags(cell || ''), x + cellPadX, y + cellPadY, {
          width: colWidths[cIdx] - cellPadX * 2,
          lineGap: 1.5,
        });
      x += colWidths[cIdx];
    });
    doc.y = y + rowH;
  });

  doc.y += 8;
}

function drawBulletList(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  heading: string,
  items: string[],
  color = COLORS.body
): void {
  if (!items || items.length === 0) return;
  ensureSpace(doc, 32);
  doc
    .font('ViBold')
    .fontSize(9.5)
    .fillColor(COLORS.navy)
    .text(heading, PAGE_MARGIN_X, doc.y, { width: contentWidth });
  doc.moveDown(0.2);

  items.forEach((item) => {
    ensureSpace(doc, 18);
    drawRichLine(doc, `• ${item}`, PAGE_MARGIN_X + 6, contentWidth - 6, {
      fontSize: 9,
      color,
    });
    doc.y += 2;
  });
  doc.y += 4;
}

export async function buildLessonPdf(
  lesson: LessonData,
  profile?: PdfProfileInfo | TeacherProfile | null
): Promise<Buffer> {
  const { doc, getBufferPromise, contentWidth } = createConfiguredDoc();

  drawDocumentBanner(doc, contentWidth, {
    kicker: `Học phần 01 · Bài giảng tương tác 5 bước · CEFR ${lesson.cefrEstimate}`,
    title: `${lesson.titleVi} (${lesson.titleEn})`,
    subtitle: 'Tài liệu ôn thi tuyển sinh vào lớp 10 THPT môn Tiếng Anh (Chuẩn GDPT 2018 · Global Success 8–9)',
    profile,
  });

  // Step 1
  drawSectionHeading(doc, contentWidth, 'BƯỚC 1. DẪN NHẬP TÌNH HUỐNG (LEAD-IN)');
  drawRichLine(doc, lesson.step1LeadIn.situationVi, PAGE_MARGIN_X, contentWidth, { fontSize: 9.5 });
  doc.y += 6;
  drawCalloutBox(doc, contentWidth, 'Ví dụ tình huống', [lesson.step1LeadIn.exampleEn]);
  drawBulletList(doc, contentWidth, 'Câu hỏi gợi mở:', lesson.step1LeadIn.guidingQuestionsVi);

  // Step 2
  drawSectionHeading(doc, contentWidth, 'BƯỚC 2. KHÁM PHÁ QUY TẮC (DISCOVERY)');
  drawRichLine(doc, lesson.step2Discovery.exampleAnalysisVi, PAGE_MARGIN_X, contentWidth, { fontSize: 9.5 });
  doc.y += 4;
  drawRichLine(doc, lesson.step2Discovery.structureComparisonVi, PAGE_MARGIN_X, contentWidth, {
    fontSize: 9,
    color: COLORS.muted,
  });
  doc.y += 6;

  const iq = lesson.step2Discovery.interactiveQuestion;
  const letters = ['A', 'B', 'C', 'D'];
  const iqLines = [
    iq.promptVi,
    `Ví dụ: ${iq.exampleEn}`,
    ...iq.options.map((opt, idx) =>
      `${letters[idx]}. ${opt}${idx === iq.correctIndex ? '  [Đáp án đúng]' : ''}`
    ),
    `Giải thích: ${iq.feedbackVi}`,
  ];
  drawCalloutBox(doc, contentWidth, 'Câu hỏi khám phá tương tác', iqLines);
  drawRichLine(doc, `Kết luận quy tắc: ${lesson.step2Discovery.ruleConclusionVi}`, PAGE_MARGIN_X, contentWidth, {
    fontSize: 9.5,
    bold: true,
    color: COLORS.navy,
  });
  doc.y += 8;

  // Step 3
  drawSectionHeading(doc, contentWidth, 'BƯỚC 3. XÂY DỰNG KIẾN THỨC HỆ THỐNG');
  drawRichLine(
    doc,
    `Khái niệm: ${lesson.step3KnowledgeConstruction.conceptVi}`,
    PAGE_MARGIN_X,
    contentWidth,
    { fontSize: 9.5 }
  );
  doc.y += 3;
  drawRichLine(
    doc,
    `Chức năng & mục đích: ${lesson.step3KnowledgeConstruction.functionVi}`,
    PAGE_MARGIN_X,
    contentWidth,
    { fontSize: 9.5 }
  );
  doc.y += 6;

  if (lesson.step3KnowledgeConstruction.formulasOrPatterns.length > 0) {
    drawTable(
      doc,
      contentWidth,
      ['Cấu trúc / Quy tắc', 'Công thức / Ký hiệu', 'Ghi chú sư phạm'],
      lesson.step3KnowledgeConstruction.formulasOrPatterns.map((f) => [
        f.title,
        f.pattern,
        f.noteVi,
      ]),
      [0.24, 0.36, 0.4]
    );
  }

  drawBulletList(doc, contentWidth, 'Cách sử dụng trọng tâm:', lesson.step3KnowledgeConstruction.usagesVi);
  drawBulletList(
    doc,
    contentWidth,
    'Dấu hiệu nhận biết & Lưu ý:',
    lesson.step3KnowledgeConstruction.signalWordsOrMarkers
  );

  if (lesson.step3KnowledgeConstruction.examples.length > 0) {
    ensureSpace(doc, 32);
    doc.font('ViBold').fontSize(9.5).fillColor(COLORS.navy).text('Ví dụ song ngữ minh họa:', PAGE_MARGIN_X, doc.y);
    doc.moveDown(0.2);
    drawTable(
      doc,
      contentWidth,
      ['Câu ví dụ tiếng Anh', 'Dịch nghĩa & Điểm nhấn'],
      lesson.step3KnowledgeConstruction.examples.map((ex) => [
        ex.en,
        ex.highlightNote ? `${ex.vi} (${ex.highlightNote})` : ex.vi,
      ]),
      [0.48, 0.52]
    );
  }

  drawBulletList(
    doc,
    contentWidth,
    'Trường hợp đặc biệt & Mở rộng:',
    lesson.step3KnowledgeConstruction.specialCasesOrExceptionsVi
  );
  if (lesson.step3KnowledgeConstruction.domainSpecificNotesVi) {
    drawCalloutBox(doc, contentWidth, 'Ghi chú chuyên sâu', [
      lesson.step3KnowledgeConstruction.domainSpecificNotesVi,
    ]);
  }

  // Step 4
  drawSectionHeading(doc, contentWidth, 'BƯỚC 4. TỔNG HỢP TRỌNG TÂM (KEY TAKEAWAYS)');
  drawBulletList(doc, contentWidth, 'Điểm cần nhớ cốt lõi:', lesson.step4KeyTakeaways.summaryBulletsVi);
  if (lesson.step4KeyTakeaways.summaryTable.length > 0) {
    drawTable(
      doc,
      contentWidth,
      ['Mục trọng tâm', 'Quy tắc cần nhớ', 'Ví dụ nhanh'],
      lesson.step4KeyTakeaways.summaryTable.map((r) => [r.label, r.detail, r.example]),
      [0.24, 0.44, 0.32]
    );
  }
  drawCalloutBox(
    doc,
    contentWidth,
    'Mẹo ghi nhớ nhanh',
    [lesson.step4KeyTakeaways.memoryAnchorVi],
    { fill: COLORS.tintBlue, border: COLORS.navyLight, titleColor: COLORS.navy }
  );

  // Step 5
  drawSectionHeading(doc, contentWidth, 'BƯỚC 5. CHIẾN THUẬT & MẸO LÀM BÀI THI VÀO 10');
  drawBulletList(doc, contentWidth, 'Lỗi học sinh hay mắc:', lesson.step5ExamTips.commonMistakesVi, COLORS.red);
  drawBulletList(doc, contentWidth, 'Cách nhận diện bẫy đáp án nhiễu:', lesson.step5ExamTips.distractorAnalysisVi);
  drawBulletList(doc, contentWidth, 'Quy trình giải nhanh trong phòng thi:', lesson.step5ExamTips.solvingStepsVi);
  if (lesson.step5ExamTips.confusableStructuresVi.length > 0) {
    drawTable(
      doc,
      contentWidth,
      ['Cặp cấu trúc dễ nhầm', 'Phân biệt nhanh'],
      lesson.step5ExamTips.confusableStructuresVi.map((c) => [c.pair, c.distinctionVi]),
      [0.34, 0.66]
    );
  }

  stampFooters(doc, `Bài giảng: ${lesson.titleEn}`);
  doc.end();
  return getBufferPromise();
}

function renderPassageBox(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  passage: ReadingPassage
): void {
  const labelMap: Record<ReadingPassage['passageType'], string> = {
    announcement: 'VĂN BẢN THÔNG BÁO / QUẢNG CÁO',
    topic_cloze: 'ĐOẠN VĂN ĐIỀN TỪ THEO CHỦ ĐỀ',
    reading_comprehension: 'BÀI ĐỌC HIỂU',
  };
  drawCalloutBox(
    doc,
    contentWidth,
    `${labelMap[passage.passageType]}: ${passage.title} (${passage.topicName})`,
    [passage.content],
    { fill: COLORS.surface, border: COLORS.border }
  );
}

function renderQuestionForSheet(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
  q: QuestionItem
): void {
  ensureSpace(doc, 72);
  const letters = ['A', 'B', 'C', 'D'];
  const headerLine = `Question ${q.number}: `;
  const promptText = q.prompt || q.instruction;

  drawRichLine(doc, `${headerLine}${promptText}`, PAGE_MARGIN_X, contentWidth, {
    fontSize: 9.5,
    bold: false,
    color: COLORS.body,
  });
  doc.y += 2;

  if (Array.isArray(q.dialogueLines) && q.dialogueLines.length > 0) {
    q.dialogueLines.forEach((line) => {
      ensureSpace(doc, 16);
      drawRichLine(doc, line, PAGE_MARGIN_X + 14, contentWidth - 14, {
        fontSize: 9,
        color: COLORS.body,
      });
      doc.y += 1.5;
    });
    doc.y += 2;
  }

  const maxOptLen = Math.max(...q.options.map((o) => stripUnderlineTags(o).length));
  if (maxOptLen <= 22) {
    // Compact 2x2 grid for short options (pronunciation, short grammar, blanks)
    const halfW = (contentWidth - 18) / 2;
    for (let row = 0; row < 2; row++) {
      ensureSpace(doc, 18);
      const y = doc.y;
      const idxLeft = row * 2;
      const idxRight = row * 2 + 1;

      drawRichLine(doc, `${letters[idxLeft]}. ${q.options[idxLeft]}`, PAGE_MARGIN_X + 12, halfW, {
        fontSize: 9.2,
      });
      const afterLeftY = doc.y;
      doc.y = y;
      drawRichLine(
        doc,
        `${letters[idxRight]}. ${q.options[idxRight]}`,
        PAGE_MARGIN_X + 12 + halfW + 6,
        halfW,
        { fontSize: 9.2 }
      );
      doc.y = Math.max(afterLeftY, doc.y) + 2;
    }
  } else {
    q.options.forEach((opt, idx) => {
      ensureSpace(doc, 16);
      drawRichLine(doc, `${letters[idx]}. ${opt}`, PAGE_MARGIN_X + 12, contentWidth - 12, {
        fontSize: 9.2,
      });
      doc.y += 1.5;
    });
  }

  doc.y += 5;
}

export async function buildQuizBundlePdf(
  bundle: GeneratedQuizBundle,
  profile?: PdfProfileInfo | TeacherProfile | null
): Promise<Buffer> {
  const { doc, getBufferPromise, contentWidth } = createConfiguredDoc();
  const modeKicker =
    bundle.mode === 'practice_exam'
      ? 'Học phần 03 · Đề luyện thi tuyển sinh vào lớp 10 THPT'
      : bundle.mode === 'exercise_type'
      ? 'Học phần 02 · Luyện chuyên sâu dạng bài chuẩn vào lớp 10'
      : 'Học phần 01 · Bộ bài tập luyện chuyên đề (20 câu)';

  drawDocumentBanner(doc, contentWidth, {
    kicker: modeKicker,
    title: bundle.title,
    subtitle: bundle.subtitle,
    profile,
    dateStr: formatDateVi(bundle.createdAt),
  });

  // Student info strip
  const boxY = doc.y;
  doc
    .save()
    .rect(PAGE_MARGIN_X, boxY, contentWidth, 24)
    .strokeColor(COLORS.border)
    .lineWidth(0.75)
    .stroke()
    .restore();
  doc
    .font('ViRegular')
    .fontSize(9)
    .fillColor(COLORS.body)
    .text(
      `Họ và tên thí sinh: ....................................................   Lớp: ............   Thời gian: ${bundle.durationMinutes ? `${bundle.durationMinutes} phút` : 'Tự luyện'}`,
      PAGE_MARGIN_X + 8,
      boxY + 6.5,
      { width: contentWidth - 16 }
    );
  doc.y = boxY + 34;

  // Part A: Questions + Passages in order
  drawSectionHeading(doc, contentWidth, 'PHẦN I. ĐỀ BÀI TRẮC NGHIỆM');
  const passageMap = new Map(bundle.passages.map((p) => [p.id, p]));
  const renderedPassages = new Set<string>();

  for (const q of bundle.questions) {
    if (q.passageId && !renderedPassages.has(q.passageId)) {
      const passage = passageMap.get(q.passageId);
      if (passage) {
        renderedPassages.add(q.passageId);
        renderPassageBox(doc, contentWidth, passage);
      }
    }
    renderQuestionForSheet(doc, contentWidth, q);
  }

  // Part B: Answer Key & Detailed Explanations on a fresh page
  doc.addPage();
  drawSectionHeading(doc, contentWidth, 'PHẦN II. ĐÁP ÁN & GIẢI THÍCH CHI TIẾT');

  const letters = ['A', 'B', 'C', 'D'];
  // Quick Answer Key Table (5 columns per row)
  const keyRows: string[][] = [];
  const cols = 5;
  for (let i = 0; i < bundle.questions.length; i += cols) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++) {
      const q = bundle.questions[i + c];
      row.push(q ? `Câu ${q.number}: ${letters[q.correctIndex]}` : '');
    }
    keyRows.push(row);
  }
  drawTable(
    doc,
    contentWidth,
    ['Đáp án (1)', 'Đáp án (2)', 'Đáp án (3)', 'Đáp án (4)', 'Đáp án (5)'],
    keyRows,
    [0.2, 0.2, 0.2, 0.2, 0.2]
  );

  // Detailed explanations
  for (const q of bundle.questions) {
    ensureSpace(doc, 76);
    const title = `Câu ${q.number} [${COGNITIVE_LABELS_VI[q.cognitiveLevel]} · ${q.knowledgeTarget}] — Đáp án đúng: ${letters[q.correctIndex]}`;
    doc.font('ViBold').fontSize(9.5).fillColor(COLORS.navy).text(title, PAGE_MARGIN_X, doc.y, {
      width: contentWidth,
    });
    doc.y += 2;

    drawRichLine(
      doc,
      `• Tóm tắt đáp án: ${q.explanation.correctAnswerSummary}`,
      PAGE_MARGIN_X + 6,
      contentWidth - 6,
      { fontSize: 8.8, color: COLORS.green }
    );
    drawRichLine(
      doc,
      `• Giải thích: ${q.explanation.detailedExplanationVi}`,
      PAGE_MARGIN_X + 6,
      contentWidth - 6,
      { fontSize: 8.8 }
    );
    if (q.explanation.ipaBreakdown && q.explanation.ipaBreakdown.length > 0) {
      drawRichLine(
        doc,
        `• Phiên âm IPA: ${q.explanation.ipaBreakdown.join('  |  ')}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.5, color: COLORS.navyLight }
      );
    }
    if (q.explanation.readingEvidence) {
      drawRichLine(
        doc,
        `• Dẫn chứng bài đọc: "${q.explanation.readingEvidence}"`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.5, color: COLORS.navyLight }
      );
    }
    if (q.explanation.transformationSteps) {
      drawRichLine(
        doc,
        `• Các bước biến đổi: ${q.explanation.transformationSteps}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.5, color: COLORS.navyLight }
      );
    }
    if (q.explanation.vietnameseTranslation) {
      drawRichLine(
        doc,
        `• Dịch nghĩa: ${q.explanation.vietnameseTranslation}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.5, color: COLORS.muted }
      );
    }
    if (q.explanation.memoryRuleOrExample) {
      drawRichLine(
        doc,
        `• Quy tắc ghi nhớ: ${q.explanation.memoryRuleOrExample}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.5, bold: true, color: COLORS.navy }
      );
    }
    doc.y += 5;
  }

  stampFooters(doc, bundle.title);
  doc.end();
  return getBufferPromise();
}

export async function buildResultReportPdf(params: {
  bundle: GeneratedQuizBundle;
  report: QuizResultReport;
  answers: Record<string, QuizAnswerRecord>;
  profile?: PdfProfileInfo | TeacherProfile | null;
}): Promise<Buffer> {
  const { bundle, report, answers, profile } = params;
  const { doc, getBufferPromise, contentWidth } = createConfiguredDoc();

  drawDocumentBanner(doc, contentWidth, {
    kicker: `Báo cáo kết quả học tập & Đề xuất cá nhân hóa${report.autoSubmitted ? ' · Tự động nộp khi hết giờ' : ''}`,
    title: report.title,
    subtitle: bundle.subtitle,
    profile,
  });

  // Score Summary Table (4 clean metric cards in 1 row)
  drawTable(
    doc,
    contentWidth,
    ['Điểm số (thang 10)', 'Độ chính xác', 'Số câu đúng / Tổng', 'Thời gian làm bài'],
    [
      [
        `${report.scoreTenScale.toFixed(2)} / 10`,
        `${report.accuracyPercent}%`,
        `${report.correctCount}/${report.totalQuestions} câu (Sai/Bỏ: ${report.wrongCount})`,
        formatSecondsToClock(report.durationSeconds),
      ],
    ],
    [0.24, 0.2, 0.36, 0.2]
  );

  // Cognitive Level Table
  drawSectionHeading(doc, contentWidth, '1. THỐNG KÊ THEO MỨC ĐỘ NHẬN THỨC & MẠCH KIẾN THỨC');
  drawTable(
    doc,
    contentWidth,
    ['Mức độ nhận thức', 'Số câu đúng', 'Tổng số câu', 'Tỷ lệ chính xác'],
    report.cognitiveBreakdown.map((c) => [
      c.labelVi,
      String(c.correct),
      String(c.total),
      `${c.accuracyPercent}%`,
    ]),
    [0.36, 0.2, 0.22, 0.22]
  );

  if (report.strandBreakdown.length > 0) {
    drawTable(
      doc,
      contentWidth,
      ['Mạch kiến thức', 'Số câu đúng', 'Tổng số câu', 'Tỷ lệ chính xác'],
      report.strandBreakdown.map((s) => [
        STRAND_LABELS_VI[s.strand],
        String(s.correct),
        String(s.total),
        `${s.accuracyPercent}%`,
      ]),
      [0.36, 0.2, 0.22, 0.22]
    );
  }

  if (report.topicBreakdown.length > 0) {
    drawTable(
      doc,
      contentWidth,
      ['Đơn vị kiến thức trọng tâm', 'Đúng / Tổng', 'Tỷ lệ chính xác'],
      report.topicBreakdown.map((t) => [
        t.target,
        `${t.correct}/${t.total}`,
        `${t.accuracyPercent}%`,
      ]),
      [0.58, 0.2, 0.22]
    );
  }

  // Personalized Learning Recommendations
  drawSectionHeading(doc, contentWidth, '2. ĐỀ XUẤT HỌC TẬP CÁ NHÂN HÓA');
  drawCalloutBox(doc, contentWidth, 'Điểm mạnh nổi bật', report.strengthsVi, {
    fill: COLORS.greenBg,
    border: '#BBF7D0',
    titleColor: COLORS.green,
  });
  drawCalloutBox(
    doc,
    contentWidth,
    'Điểm yếu & Lỗi thường gặp cần khắc phục',
    [...report.weaknessesVi, ...report.commonErrorsVi],
    {
      fill: COLORS.redBg,
      border: '#FECACA',
      titleColor: COLORS.red,
    }
  );
  drawCalloutBox(
    doc,
    contentWidth,
    'Lộ trình & Đề xuất ôn tập cá nhân hóa tiếp theo',
    report.nextTopicsVi,
    {
      fill: COLORS.tintBlue,
      border: COLORS.navyLight,
      titleColor: COLORS.navy,
    }
  );

  // Wrong / Unanswered Questions Review
  if (report.wrongQuestions.length > 0) {
    drawSectionHeading(
      doc,
      contentWidth,
      `3. RÀ SOÁT ${report.wrongQuestions.length} CÂU CHƯA ĐÚNG / CHƯA LÀM`
    );
    const letters = ['A', 'B', 'C', 'D'];
    report.wrongQuestions.forEach((q) => {
      ensureSpace(doc, 72);
      const rec = answers[q.id];
      const chosenText =
        rec !== undefined
          ? `Học sinh chọn ${letters[rec.firstSelectedIndex]} (${stripUnderlineTags(q.options[rec.firstSelectedIndex] || '')})`
          : 'Chưa chọn đáp án';
      const rightText = `Đáp án đúng: ${letters[q.correctIndex]} (${stripUnderlineTags(q.options[q.correctIndex] || '')})`;

      doc
        .font('ViBold')
        .fontSize(9.5)
        .fillColor(COLORS.navy)
        .text(`Câu ${q.number} · ${q.knowledgeTarget} (${COGNITIVE_LABELS_VI[q.cognitiveLevel]})`, PAGE_MARGIN_X, doc.y, {
          width: contentWidth,
        });
      doc.y += 2;
      drawRichLine(doc, q.prompt || q.instruction, PAGE_MARGIN_X + 6, contentWidth - 6, {
        fontSize: 9,
      });
      drawRichLine(
        doc,
        `• ${chosenText}   |   ${rightText}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.8, bold: true, color: COLORS.red }
      );
      drawRichLine(
        doc,
        `• Giải thích: ${q.explanation.detailedExplanationVi}`,
        PAGE_MARGIN_X + 6,
        contentWidth - 6,
        { fontSize: 8.8 }
      );
      if (q.explanation.memoryRuleOrExample) {
        drawRichLine(
          doc,
          `• Ghi nhớ: ${q.explanation.memoryRuleOrExample}`,
          PAGE_MARGIN_X + 6,
          contentWidth - 6,
          { fontSize: 8.5, color: COLORS.navyLight }
        );
      }
      doc.y += 5;
    });
  }

  stampFooters(doc, `Kết quả học tập: ${report.title}`);
  doc.end();
  return getBufferPromise();
}
