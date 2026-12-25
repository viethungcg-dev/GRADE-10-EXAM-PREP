import crypto from 'crypto';
import {
  CognitiveLevel,
  ExerciseTypeId,
  GeneratedQuizBundle,
  KnowledgeStrand,
  LessonData,
  QuestionItem,
  ReadingPassage,
} from '../src/types/app';
import {
  EXERCISE_TYPE_SPECS,
  findKnowledgeItemById,
  TEXTBOOK_TOPICS,
} from '../src/data/curriculumDb';
import { validateQuizBundle } from '../src/utils/scoringAnalytics';
import { buildGroundedContextFromDocs } from './documentProcessor';
import { callGeminiJson } from './geminiClient';

const SYSTEM_BASE = `Bạn là chuyên gia biên soạn giáo án và đề thi tuyển sinh vào lớp 10 THPT môn Tiếng Anh (chuẩn GDPT 2018, sách giáo khoa Global Success 8 & 9, chuẩn đầu ra CEFR A2–B1).
QUY TẮC BẮT BUỘC:
1. Giải thích cho học sinh Việt Nam bằng tiếng Việt rõ ràng, dễ hiểu, ví dụ tiếng Anh chuẩn xác.
2. Từ vựng và chủ đề bám sát 12 Unit Global Success 9 (và nền tảng Global Success 8).
3. TUYỆT ĐỐI KHÔNG đưa câu điều kiện loại 2, câu điều kiện loại 3 hoặc câu ước (wish) cho quá khứ vào bất kỳ bài tập hay đề thi nào.
4. Với câu hỏi phát âm, dùng thẻ [u]...[/u] quanh đúng các chữ cái được gạch chân trong mỗi phương án (ví dụ: "collect[u]ed[/u]").
5. Mỗi câu hỏi trắc nghiệm bắt buộc có đúng 4 phương án A, B, C, D khác nhau hoàn toàn và chỉ có 1 đáp án đúng duy nhất (correctIndex từ 0 đến 3).`;

const LESSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    topicItemId: { type: 'string' },
    titleEn: { type: 'string' },
    titleVi: { type: 'string' },
    pedagogicalFocus: { type: 'string' },
    cefrEstimate: { type: 'string' },
    step1LeadIn: {
      type: 'object',
      properties: {
        situationVi: { type: 'string' },
        exampleEn: { type: 'string' },
        guidingQuestionsVi: { type: 'array', items: { type: 'string' } },
      },
      required: ['situationVi', 'exampleEn', 'guidingQuestionsVi'],
    },
    step2Discovery: {
      type: 'object',
      properties: {
        exampleAnalysisVi: { type: 'string' },
        structureComparisonVi: { type: 'string' },
        interactiveQuestion: {
          type: 'object',
          properties: {
            promptVi: { type: 'string' },
            exampleEn: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            feedbackVi: { type: 'string' },
          },
          required: ['promptVi', 'exampleEn', 'options', 'correctIndex', 'feedbackVi'],
        },
        ruleConclusionVi: { type: 'string' },
      },
      required: ['exampleAnalysisVi', 'structureComparisonVi', 'interactiveQuestion', 'ruleConclusionVi'],
    },
    step3KnowledgeConstruction: {
      type: 'object',
      properties: {
        conceptVi: { type: 'string' },
        functionVi: { type: 'string' },
        formulasOrPatterns: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              pattern: { type: 'string' },
              noteVi: { type: 'string' },
            },
            required: ['title', 'pattern', 'noteVi'],
          },
        },
        usagesVi: { type: 'array', items: { type: 'string' } },
        signalWordsOrMarkers: { type: 'array', items: { type: 'string' } },
        examples: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              en: { type: 'string' },
              vi: { type: 'string' },
              highlightNote: { type: 'string' },
            },
            required: ['en', 'vi'],
          },
        },
        specialCasesOrExceptionsVi: { type: 'array', items: { type: 'string' } },
        domainSpecificNotesVi: { type: 'string' },
      },
      required: [
        'conceptVi',
        'functionVi',
        'formulasOrPatterns',
        'usagesVi',
        'signalWordsOrMarkers',
        'examples',
        'specialCasesOrExceptionsVi',
        'domainSpecificNotesVi',
      ],
    },
    step4KeyTakeaways: {
      type: 'object',
      properties: {
        summaryBulletsVi: { type: 'array', items: { type: 'string' } },
        summaryTable: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              detail: { type: 'string' },
              example: { type: 'string' },
            },
            required: ['label', 'detail', 'example'],
          },
        },
        memoryAnchorVi: { type: 'string' },
      },
      required: ['summaryBulletsVi', 'summaryTable', 'memoryAnchorVi'],
    },
    step5ExamTips: {
      type: 'object',
      properties: {
        commonMistakesVi: { type: 'array', items: { type: 'string' } },
        distractorAnalysisVi: { type: 'array', items: { type: 'string' } },
        solvingStepsVi: { type: 'array', items: { type: 'string' } },
        confusableStructuresVi: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pair: { type: 'string' },
              distinctionVi: { type: 'string' },
            },
            required: ['pair', 'distinctionVi'],
          },
        },
      },
      required: ['commonMistakesVi', 'distractorAnalysisVi', 'solvingStepsVi', 'confusableStructuresVi'],
    },
  },
  required: [
    'topicItemId',
    'titleEn',
    'titleVi',
    'pedagogicalFocus',
    'cefrEstimate',
    'step1LeadIn',
    'step2Discovery',
    'step3KnowledgeConstruction',
    'step4KeyTakeaways',
    'step5ExamTips',
  ],
};

const QUESTION_BATCH_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    passages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          passageType: { type: 'string' },
          topicName: { type: 'string' },
          wordCount: { type: 'integer' },
          content: { type: 'string' },
        },
        required: ['id', 'title', 'passageType', 'topicName', 'wordCount', 'content'],
      },
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          number: { type: 'integer' },
          exerciseType: { type: 'string' },
          strand: { type: 'string' },
          topic: { type: 'string' },
          knowledgeTarget: { type: 'string' },
          cefrEstimate: { type: 'string' },
          cognitiveLevel: { type: 'string' },
          instruction: { type: 'string' },
          prompt: { type: 'string' },
          dialogueLines: { type: 'array', items: { type: 'string' } },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          passageId: { type: 'string' },
          explanation: {
            type: 'object',
            properties: {
              correctAnswerSummary: { type: 'string' },
              testedKnowledge: { type: 'string' },
              detailedExplanationVi: { type: 'string' },
              distractorReasonsVi: { type: 'array', items: { type: 'string' } },
              vietnameseTranslation: { type: 'string' },
              memoryRuleOrExample: { type: 'string' },
              readingEvidence: { type: 'string' },
              ipaBreakdown: { type: 'array', items: { type: 'string' } },
              dialogueCoherenceNote: { type: 'string' },
              transformationSteps: { type: 'string' },
              encouragement: { type: 'string' },
            },
            required: [
              'correctAnswerSummary',
              'testedKnowledge',
              'detailedExplanationVi',
              'distractorReasonsVi',
              'vietnameseTranslation',
              'memoryRuleOrExample',
              'encouragement',
            ],
          },
        },
        required: [
          'number',
          'exerciseType',
          'strand',
          'topic',
          'knowledgeTarget',
          'cefrEstimate',
          'cognitiveLevel',
          'instruction',
          'prompt',
          'options',
          'correctIndex',
          'explanation',
        ],
      },
    },
    testedGrammarTargets: { type: 'array', items: { type: 'string' } },
  },
  required: ['passages', 'questions'],
};

interface RawBatchResponse {
  passages: ReadingPassage[];
  questions: Array<Omit<QuestionItem, 'id'>>;
  testedGrammarTargets?: string[];
}

const LESSON_CACHE_TTL_MS = 15 * 60 * 1000;
const lessonCache = new Map<string, { data: LessonData; expiresAt: number }>();
const inFlightLessons = new Map<string, Promise<LessonData>>();
const inFlightGenerations = new Map<string, Promise<GeneratedQuizBundle>>();

function normalizeCognitive(val: string): CognitiveLevel {
  if (val === 'nhan_biet' || val === 'thong_hieu' || val === 'van_dung') return val;
  if (/hiểu|thong/i.test(val)) return 'thong_hieu';
  if (/vận|van/i.test(val)) return 'van_dung';
  return 'nhan_biet';
}

function normalizeStrand(val: string, exType: ExerciseTypeId): KnowledgeStrand {
  if (val === 'Language' || val === 'Reading' || val === 'Writing') return val;
  if (exType === 'announcement_cloze' || exType === 'topic_cloze' || exType === 'reading_comprehension') {
    return 'Reading';
  }
  if (exType === 'sentence_transformation' || exType === 'sentence_combination') {
    return 'Writing';
  }
  return 'Language';
}

function normalizeQuestions(
  rawList: Array<Omit<QuestionItem, 'id'>>,
  defaultType?: ExerciseTypeId
): QuestionItem[] {
  return rawList.map((q, idx) => {
    const exType = (q.exerciseType as ExerciseTypeId) || defaultType || 'vocab_grammar';
    const opts = Array.isArray(q.options) ? q.options.slice(0, 4) : ['A', 'B', 'C', 'D'];
    while (opts.length < 4) opts.push(`Option ${opts.length + 1}`);
    const reasons = Array.isArray(q.explanation?.distractorReasonsVi)
      ? q.explanation.distractorReasonsVi.slice(0, 4)
      : ['', '', '', ''];
    while (reasons.length < 4) reasons.push('Phương án gây nhiễu không phù hợp ngữ cảnh.');
    const safeIdx = Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0;

    return {
      ...q,
      id: `q_${crypto.randomUUID().slice(0, 8)}_${q.number || idx + 1}`,
      number: q.number || idx + 1,
      exerciseType: exType,
      strand: normalizeStrand(q.strand, exType),
      cognitiveLevel: normalizeCognitive(q.cognitiveLevel),
      cefrEstimate: q.cefrEstimate === 'A1' || q.cefrEstimate === 'B1' ? q.cefrEstimate : 'A2',
      options: opts as [string, string, string, string],
      correctIndex: safeIdx,
      explanation: {
        correctAnswerSummary: q.explanation?.correctAnswerSummary || `Đáp án ${['A', 'B', 'C', 'D'][safeIdx]}.`,
        testedKnowledge: q.explanation?.testedKnowledge || q.knowledgeTarget,
        detailedExplanationVi: q.explanation?.detailedExplanationVi || 'Giải thích chi tiết theo ngữ cảnh câu hỏi.',
        distractorReasonsVi: reasons as [string, string, string, string],
        vietnameseTranslation: q.explanation?.vietnameseTranslation || '',
        memoryRuleOrExample: q.explanation?.memoryRuleOrExample || '',
        readingEvidence: q.explanation?.readingEvidence,
        ipaBreakdown: q.explanation?.ipaBreakdown,
        dialogueCoherenceNote: q.explanation?.dialogueCoherenceNote,
        transformationSteps: q.explanation?.transformationSteps,
        encouragement: q.explanation?.encouragement || 'Làm tốt lắm! Tiếp tục giữ vững phong độ nhé.',
      },
    };
  });
}

export async function generateLessonWithAI(topicItemId: string): Promise<LessonData> {
  const found = findKnowledgeItemById(topicItemId);
  if (!found) {
    throw new Error('Không tìm thấy mục kiến thức được chọn.');
  }

  const cached = lessonCache.get(topicItemId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const pending = inFlightLessons.get(topicItemId);
  if (pending) {
    return pending;
  }

  const focusGuidance: Record<LessonData['pedagogicalFocus'], string> = {
    phonetics:
      'Trọng tâm NGỮ ÂM: Bước 3 bắt buộc phân tích theo ký hiệu IPA chuẩn, âm hữu thanh/vô thanh, dấu hiệu chính tả thường gặp, ngoại lệ (honest, hour, naked...) và bảng từ mẫu Global Success 8–9.',
    communication:
      'Trọng tâm GIAO TIẾP: Bước 3 phân tích ngữ cảnh giao tiếp, cặp kề hỏi–đáp, mức độ lịch sự (thân mật vs trang trọng), cấu trúc mở rộng câu trả lời và cách sắp xếp lượt lời logic.',
    vocabulary:
      'Trọng tâm TỪ VỰNG: Bước 3 trình bày từ loại, tiền tố/hậu tố, collocations, phrasal verbs, giới từ đi kèm, phân biệt từ dễ nhầm trong ngữ cảnh Global Success 8–9.',
    grammar:
      'Trọng tâm NGỮ PHÁP: Bước 3 giải thích khái niệm, chức năng, công thức khẳng định/phủ định/nghi vấn, dấu hiệu nhận biết, ví dụ song ngữ, ngoại lệ và đối chiếu cấu trúc dễ nhầm.',
  };

  const prompt = `Hãy soạn bài giảng tương tác 5 bước cho học sinh lớp 9 ôn thi vào lớp 10 về nội dung:
- Nhóm kiến thức: ${found.group.nameVi} (${found.group.nameEn})
- Chuyên đề: ${found.topic.nameVi} (${found.topic.nameEn})
- Nội dung cụ thể: ${found.item.nameVi} (${found.item.nameEn}) [ID: ${found.item.id}]
- Mô tả tóm tắt: ${found.item.summaryVi}
- Trình độ CEFR mục tiêu: ${found.item.cefrRange}

${focusGuidance[found.item.pedagogicalFocus]}

YÊU CẦU 5 BƯỚC:
1. step1LeadIn: Tình huống thực tế gần gũi học sinh lớp 9 + ví dụ tiếng Anh + 2 câu hỏi gợi mở.
2. step2Discovery: Phân tích ví dụ, so sánh cấu trúc, 1 câu hỏi khám phá tương tác (4 đáp án, correctIndex từ 0-3, feedback tiếng Việt) và kết luận quy tắc.
3. step3KnowledgeConstruction: Xây dựng kiến thức hệ thống đầy đủ công thức, cách dùng, dấu hiệu, ví dụ song ngữ, trường hợp đặc biệt và domainSpecificNotesVi.
4. step4KeyTakeaways: Tóm tắt cốt lõi + bảng đối chiếu dễ nhớ + câu thần chú/mẹo nhớ (memoryAnchorVi).
5. step5ExamTips: Lỗi học sinh hay mắc, phân tích bẫy đáp án nhiễu, các bước làm bài thi nhanh, cặp cấu trúc dễ nhầm.

Trả về JSON khớp đúng schema, đặt topicItemId="${found.item.id}" và pedagogicalFocus="${found.item.pedagogicalFocus}".`;

  const task = (async () => {
    const lesson = await callGeminiJson<LessonData>({
      systemInstruction: SYSTEM_BASE,
      prompt,
      schema: LESSON_SCHEMA,
      thinkingLevel: 'low',
    });

    lesson.topicItemId = found.item.id;
    lesson.pedagogicalFocus = found.item.pedagogicalFocus;
    lessonCache.set(topicItemId, {
      data: lesson,
      expiresAt: Date.now() + LESSON_CACHE_TTL_MS,
    });
    return lesson;
  })();

  inFlightLessons.set(topicItemId, task);
  try {
    return await task;
  } finally {
    inFlightLessons.delete(topicItemId);
  }
}

export async function generateTopicExercisesWithAI(
  topicItemId: string,
  referenceDocIds: string[]
): Promise<GeneratedQuizBundle> {
  const dedupeKey = `topic:${topicItemId}:${referenceDocIds.slice().sort().join(',')}`;
  const existing = inFlightGenerations.get(dedupeKey);
  if (existing) return existing;

  const run = generateTopicExercisesWithAIImpl(topicItemId, referenceDocIds);
  inFlightGenerations.set(dedupeKey, run);
  try {
    return await run;
  } finally {
    inFlightGenerations.delete(dedupeKey);
  }
}

async function generateTopicExercisesWithAIImpl(
  topicItemId: string,
  referenceDocIds: string[]
): Promise<GeneratedQuizBundle> {
  const found = findKnowledgeItemById(topicItemId);
  if (!found) {
    throw new Error('Không tìm thấy chuyên đề kiến thức.');
  }

  const grounded = buildGroundedContextFromDocs(referenceDocIds, 3500);
  const defaultType: ExerciseTypeId =
    found.item.pedagogicalFocus === 'phonetics'
      ? 'pronunciation'
      : found.item.pedagogicalFocus === 'communication'
      ? 'communication'
      : 'vocab_grammar';

  const prompt = `Hãy tạo ĐÚNG 20 CÂU HỎI trắc nghiệm 4 lựa chọn (A, B, C, D) để luyện tập chuyên đề:
- Chuyên đề: ${found.topic.nameVi} (${found.topic.nameEn})
- Nội dung cụ thể: ${found.item.nameVi} (${found.item.nameEn})
- Phạm vi: Tiếng Anh THCS (chủ yếu Global Success 9, kết hợp nền lớp 8), CEFR A2–B1.

PHÂN BỔ MỨC ĐỘ NHẬN THỨC BẮT BUỘC (tổng = 20):
- Câu 1 đến 8: cognitiveLevel = "nhan_biet" (8 câu - 40%)
- Câu 9 đến 14: cognitiveLevel = "thong_hieu" (6 câu - 30%)
- Câu 15 đến 20: cognitiveLevel = "van_dung" (6 câu - 30%)

Loại câu hỏi chính: "${defaultType}" (riêng nếu chuyên đề là ngữ pháp, các câu Vận dụng 18–20 có thể kết hợp "sentence_transformation" hoặc "sentence_combination").
${
  found.item.pedagogicalFocus === 'phonetics'
    ? 'Mỗi câu phát âm: cả 4 options dùng thẻ [u]...[/u] quanh đúng phần chữ cái gạch chân và explanation.ipaBreakdown ghi IPA đầy đủ của 4 từ.'
    : ''
}
${
  found.item.pedagogicalFocus === 'communication'
    ? 'Mỗi câu giao tiếp: cung cấp dialogueLines (3–4 lượt lời đánh nhãn a, b, c, d) để học sinh sắp xếp thứ tự mạch lạc.'
    : ''
}
${grounded.contextText ? `\nTÀI LIỆU THAM KHẢO (chỉ học văn phong/cấu trúc, không sao chép nguyên văn câu hỏi):\n${grounded.contextText}` : ''}

Phân bổ đáp án đúng A/B/C/D đều nhau (mỗi chữ cái khoảng 5 lần).
Trả về JSON theo schema (passages: [] rỗng, questions: mảng 20 câu đánh số 1..20).`;

  const raw = await callGeminiJson<RawBatchResponse>({
    systemInstruction: SYSTEM_BASE,
    prompt,
    schema: QUESTION_BATCH_SCHEMA,
    thinkingLevel: 'low',
  });

  let questions = normalizeQuestions(raw.questions || [], defaultType).slice(0, 20);
  // Enforce sequential 1..20 and 8-6-6 labeling safeguard if minor tag drift occurred while keeping prompt level intact
  questions = questions.map((q, idx) => ({
    ...q,
    number: idx + 1,
    cognitiveLevel: idx < 8 ? 'nhan_biet' : idx < 14 ? 'thong_hieu' : 'van_dung',
    passageId: undefined,
  }));

  const bundle: GeneratedQuizBundle = {
    id: `topic_${crypto.randomUUID().slice(0, 8)}`,
    mode: 'grammar_practice',
    title: `Luyện tập: ${found.item.nameVi}`,
    subtitle: `${found.item.nameEn} · 20 câu (8 Nhận biết · 6 Thông hiểu · 6 Vận dụng)`,
    createdAt: new Date().toISOString(),
    passages: [],
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      cognitiveCounts: { nhan_biet: 8, thong_hieu: 6, van_dung: 6 },
      strandCounts: { Language: 20, Reading: 0, Writing: 0 },
      answerDistribution: [0, 0, 0, 0],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: [found.item.nameEn],
  };

  bundle.validation = validateQuizBundle(bundle, {
    hasThreeYearBank: grounded.hasThreeYearBank,
    sourceExcerpts: grounded.sourceExcerpts,
    attempts: 1,
  });

  if (!bundle.validation.passed) {
    throw new Error(
      `Bộ câu hỏi AI chưa đạt kiểm định chất lượng: ${bundle.validation.issues
        .filter((i) => i.severity === 'error')
        .map((i) => i.message)
        .join(' ')}`
    );
  }

  return bundle;
}

export async function generateExerciseTypeWithAI(params: {
  typeId: ExerciseTypeId;
  textbookTopicId: string;
  referenceDocIds: string[];
  previouslyTestedGrammar?: string[];
}): Promise<GeneratedQuizBundle> {
  const dedupeKey = `extype:${params.typeId}:${params.textbookTopicId}:${params.referenceDocIds.slice().sort().join(',')}`;
  const existing = inFlightGenerations.get(dedupeKey);
  if (existing) return existing;

  const run = generateExerciseTypeWithAIImpl(params);
  inFlightGenerations.set(dedupeKey, run);
  try {
    return await run;
  } finally {
    inFlightGenerations.delete(dedupeKey);
  }
}

async function generateExerciseTypeWithAIImpl(params: {
  typeId: ExerciseTypeId;
  textbookTopicId: string;
  referenceDocIds: string[];
  previouslyTestedGrammar?: string[];
}): Promise<GeneratedQuizBundle> {
  const spec = EXERCISE_TYPE_SPECS.find((s) => s.id === params.typeId);
  const tbTopic = TEXTBOOK_TOPICS.find((t) => t.id === params.textbookTopicId) ?? TEXTBOOK_TOPICS[0];
  if (!spec) {
    throw new Error('Không tìm thấy dạng bài tập được chọn.');
  }

  const grounded = buildGroundedContextFromDocs(params.referenceDocIds, 3200);
  const allPassages: ReadingPassage[] = [];
  const allQuestions: QuestionItem[] = [];

  if (spec.defaultPassageCount > 0) {
    // Generate in two smaller batches (e.g. 3 passages + 2 passages) to prevent token truncation
    const batchSizes = [3, spec.defaultPassageCount - 3].filter((n) => n > 0);
    let currentQ = 1;
    let pCounter = 1;

    for (const count of batchSizes) {
      const totalQInBatch = count * spec.questionsPerPassage;
      const passageType =
        params.typeId === 'announcement_cloze'
          ? 'announcement'
          : params.typeId === 'topic_cloze'
          ? 'topic_cloze'
          : 'reading_comprehension';

      const wordRange =
        params.typeId === 'announcement_cloze'
          ? '100–120 từ'
          : params.typeId === 'topic_cloze'
          ? '150–180 từ'
          : '180–220 từ';

      const detailRule =
        params.typeId === 'announcement_cloze'
          ? 'Mỗi thông báo/quảng cáo có 3 chỗ trống: 1 Grammar (tránh trùng kiến thức đã kiểm tra trước đó), 1 Word form, 1 Word choice. Trong content đánh dấu rõ [N] tại vị trí chỗ trống.'
          : params.typeId === 'topic_cloze'
          ? 'Mỗi đoạn văn có 5 chỗ trống: 1 Connector, 1 Preposition, 1 Collocation/Fixed expression, 2 Word choice (hoặc 1 Word choice + 1 Grammar chưa trùng). Trong content đánh dấu rõ [N].'
          : 'Mỗi bài đọc có 6 câu hỏi gồm đủ 6 kỹ năng: 1 Reference, 1 Opposite, 1 Closest, 1 Main idea, 1 Details, 1 True/Not True/Not Mentioned (4 nhận định rõ ràng). Ghi readingEvidence trích nguyên văn câu trong bài đọc.';

      const prompt = `Tạo ${count} bài đọc thuộc dạng "${spec.nameVi}" theo chủ đề Global Success:
- Unit ${tbTopic.unitNumber} (Lớp ${tbTopic.grade}): ${tbTopic.nameEn} (${tbTopic.nameVi})
- Từ vựng gợi ý: ${tbTopic.keyVocabulary.join(', ')}
- Ngữ pháp gợi ý: ${tbTopic.keyGrammar.join(', ')}
- Độ dài mỗi văn bản: ${wordRange}.
- Tổng số câu hỏi trong đợt này: ${totalQInBatch} câu, đánh số từ ${currentQ} đến ${currentQ + totalQInBatch - 1}.
- Số thứ tự bài đọc bắt đầu từ p_${pCounter}. Mỗi câu hỏi liên kết chính xác passageId tương ứng.
- ${detailRule}
${
  params.previouslyTestedGrammar?.length
    ? `- Tránh lặp lại các điểm ngữ pháp đã kiểm tra: ${params.previouslyTestedGrammar.join(', ')}.`
    : ''
}
${grounded.contextText ? `\nTài liệu tham khảo:\n${grounded.contextText}` : ''}

Trả về JSON theo schema với ${count} passages và ${totalQInBatch} questions.`;

      const batch = await callGeminiJson<RawBatchResponse>({
        systemInstruction: SYSTEM_BASE,
        prompt,
        schema: QUESTION_BATCH_SCHEMA,
        thinkingLevel: 'low',
      });

      const idMap = new Map<string, string>();
      (batch.passages || []).slice(0, count).forEach((p, idx) => {
        const cleanId = `p_${params.typeId}_${pCounter + idx}`;
        idMap.set(p.id, cleanId);
        allPassages.push({
          ...p,
          id: cleanId,
          passageType,
          topicName: tbTopic.nameEn,
        });
      });

      const batchQs = normalizeQuestions(batch.questions || [], params.typeId).slice(0, totalQInBatch);
      batchQs.forEach((q, idx) => {
        const expectedPassageIdx = Math.floor(idx / spec.questionsPerPassage);
        const mappedPassageId =
          (q.passageId && idMap.get(q.passageId)) ||
          `p_${params.typeId}_${pCounter + expectedPassageIdx}`;
        allQuestions.push({
          ...q,
          number: currentQ + idx,
          strand: 'Reading',
          exerciseType: params.typeId,
          passageId: mappedPassageId,
        });
      });

      currentQ += totalQInBatch;
      pCounter += count;
    }
  } else {
    const specificPromptMap: Record<string, string> = {
      pronunciation: `Tạo 10 câu Phát âm (Chọn từ có phần gạch chân phát âm khác: -s/-es, -ed, nguyên âm đơn/đôi, phụ âm, phụ âm câm). Cả 4 options dùng [u]...[/u] quanh chữ cái gạch chân và ghi ipaBreakdown đủ 4 từ.`,
      communication: `Tạo 10 câu Sắp xếp 3–5 lượt lời (dialogueLines) thành đoạn hội thoại mạch lạc theo 24 chức năng giao tiếp chuẩn THCS. Ghi dialogueCoherenceNote phân tích liên kết lời thoại.`,
      vocab_grammar: `Tạo 12 câu Từ vựng & Ngữ pháp gồm ĐÚNG 7 câu Từ vựng (3 Word choice, 1 Word form, 1 Collocation/Fixed expression, 1 Phrasal verb, 1 Preposition) và 5 câu Ngữ pháp chọn từ (Quantifiers, Verb tenses, Verb forms, Relative pronouns, S-V agreement, Articles, Modal verbs).`,
      sentence_transformation: `Tạo 5 câu Viết lại câu giữ nguyên nghĩa (chọn 5 trong 6 chuyên đề: Reported speech, Comparisons, Conditional Type 1, Concession/Reason, Wish hiện tại, Phrasal verb). Ghi transformationSteps từng bước.`,
      sentence_combination: `Tạo 5 câu Kết hợp hai câu đơn (chọn 5 trong 6 chuyên đề: So/Such...that, Double comparatives, Time clauses, Relative clauses, Concession/Reason, Wish hiện tại). Ghi transformationSteps từng bước.`,
    };

    const prompt = `Tạo ĐÚNG ${spec.totalQuestions} CÂU HỎI dạng "${spec.nameVi}" theo chủ đề Global Success:
- Unit ${tbTopic.unitNumber} (Lớp ${tbTopic.grade}): ${tbTopic.nameEn} (${tbTopic.nameVi})
- Từ vựng trọng tâm: ${tbTopic.keyVocabulary.join(', ')}
- Yêu cầu chuyên biệt: ${specificPromptMap[params.typeId] || spec.descriptionVi}
- Phân bổ mức độ: ${spec.cognitiveTarget.nhan_biet} Nhận biết, ${spec.cognitiveTarget.thong_hieu} Thông hiểu, ${spec.cognitiveTarget.van_dung} Vận dụng.
${grounded.contextText ? `\nTài liệu tham khảo:\n${grounded.contextText}` : ''}

Trả về JSON theo schema (passages: [] rỗng, questions: ${spec.totalQuestions} câu đánh số 1..${spec.totalQuestions}).`;

    const res = await callGeminiJson<RawBatchResponse>({
      systemInstruction: SYSTEM_BASE,
      prompt,
      schema: QUESTION_BATCH_SCHEMA,
      thinkingLevel: 'low',
    });

    const normalized = normalizeQuestions(res.questions || [], params.typeId).slice(
      0,
      spec.totalQuestions
    );
    normalized.forEach((q, idx) => {
      allQuestions.push({
        ...q,
        number: idx + 1,
        exerciseType: params.typeId,
        strand: spec.strand,
        passageId: undefined,
      });
    });
  }

  const bundle: GeneratedQuizBundle = {
    id: `extype_${crypto.randomUUID().slice(0, 8)}`,
    mode: 'exercise_type',
    title: spec.nameVi,
    subtitle: `Chủ đề: ${tbTopic.nameEn} (Lớp ${tbTopic.grade}) · ${allQuestions.length} câu`,
    createdAt: new Date().toISOString(),
    passages: allPassages,
    questions: allQuestions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: allQuestions.length,
      cognitiveCounts: { nhan_biet: 0, thong_hieu: 0, van_dung: 0 },
      strandCounts: { Language: 0, Reading: 0, Writing: 0 },
      answerDistribution: [0, 0, 0, 0],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: Array.from(new Set(allQuestions.map((q) => q.knowledgeTarget))),
  };

  bundle.validation = validateQuizBundle(bundle, {
    hasThreeYearBank: grounded.hasThreeYearBank,
    sourceExcerpts: grounded.sourceExcerpts,
    attempts: 1,
  });

  if (!bundle.validation.passed) {
    throw new Error(
      `Bộ bài tập AI chưa đạt kiểm định: ${bundle.validation.issues
        .filter((i) => i.severity === 'error')
        .map((i) => i.message)
        .join(' ')}`
    );
  }

  return bundle;
}

export async function generatePracticeExamWithAI(
  docIds: string[]
): Promise<GeneratedQuizBundle> {
  const dedupeKey = `exam:${docIds.slice().sort().join(',')}`;
  const existing = inFlightGenerations.get(dedupeKey);
  if (existing) return existing;

  const run = generatePracticeExamWithAIImpl(docIds);
  inFlightGenerations.set(dedupeKey, run);
  try {
    return await run;
  } finally {
    inFlightGenerations.delete(dedupeKey);
  }
}

async function generatePracticeExamWithAIImpl(
  docIds: string[]
): Promise<GeneratedQuizBundle> {
  const grounded = buildGroundedContextFromDocs(docIds, 5000);
  if (!grounded.contextText.trim()) {
    throw new Error('Vui lòng tải lên ít nhất 1 đề thi mẫu hoặc tài liệu tham khảo trước khi tạo đề 40 câu.');
  }

  // Generate exam in 3 controlled section batches so 40 rich questions + 3 passages + full 7-part Vietnamese explanations never truncate
  const batch1Prompt = `Dựa trên cấu trúc tài liệu tham khảo bên dưới, tạo PHẦN I, II, III (Câu 1 đến Câu 16, mạch Language) cho ĐỀ THI VÀO LỚP 10 (tổng cộng 16 câu: 12 nhan_biet, 2 thong_hieu, 2 van_dung):
- Câu 1–2 (pronunciation, nhan_biet): Phát âm (KHÔNG ra Trọng âm từ!). Dùng [u]...[/u] quanh chữ cái gạch chân và điền ipaBreakdown cho 4 từ.
- Câu 3–14 (vocab_grammar: 10 nhan_biet, 2 thong_hieu): ĐÚNG 7 câu Từ vựng (3 Word choice, 1 Word form, 1 Collocation/Fixed expression, 1 Phrasal verb, 1 Preposition) + 5 câu Ngữ pháp chọn từ: Quantifiers, Verb tenses, Verb forms, Relative pronouns, S-V agreement, Articles, Modal verbs. Liệt kê các điểm ngữ pháp đã dùng vào testedGrammarTargets.
- Câu 15–16 (communication, van_dung): Sắp xếp hội thoại (Câu 15 đúng 3 lượt lời a,b,c; Câu 16 đúng 4 lượt lời a,b,c,d). Cung cấp dialogueLines và dialogueCoherenceNote.

NGỮ CẢNH TÀI LIỆU MẪU (SÁNG TẠO NGỮ LIỆU MỚI, KHÔNG SAO CHÉP NGUYÊN VĂN):
${grounded.contextText.slice(0, 3200)}

Trả về JSON theo schema (passages: [], questions: Câu 1..16).`;

  const batch1 = await callGeminiJson<RawBatchResponse>({
    systemInstruction: SYSTEM_BASE,
    prompt: batch1Prompt,
    schema: QUESTION_BATCH_SCHEMA,
    thinkingLevel: 'low',
  });

  const testedPart2Grammar = (batch1.testedGrammarTargets || []).slice(0, 8);

  const batch2Prompt = `Tạo PHẦN IV, V, VI (Câu 17 đến Câu 30, mạch Reading) cho ĐỀ THI VÀO LỚP 10 (tổng 14 câu: 4 nhan_biet, 8 thong_hieu, 2 van_dung):
1. Passage "exam_p_ann" (announcement, ~100 từ): Thông báo/Quảng cáo có chỗ trống [17], [18], [19].
   - Câu 17 (announcement_cloze, nhan_biet, passageId="exam_p_ann"): 1 điểm Ngữ pháp CHƯA kiểm tra ở Phần II (${testedPart2Grammar.join(', ')}).
   - Câu 18 (announcement_cloze, nhan_biet, passageId="exam_p_ann"): 1 Word form.
   - Câu 19 (announcement_cloze, thong_hieu, passageId="exam_p_ann"): 1 Word choice.
2. Passage "exam_p_cloze" (topic_cloze, 160–180 từ, chủ đề Global Success 9): có chỗ trống [20], [21], [22], [23], [24].
   - Câu 20–21: nhan_biet; Câu 22–24: thong_hieu (gồm 1 Connector, 1 Preposition, 1 Collocation, 1 Word choice, 1 Word choice/Grammar chưa trùng).
3. Passage "exam_p_read" (reading_comprehension, 180–200 từ, chủ đề Global Success 9):
   - Câu 25–28: thong_hieu; Câu 29–30: van_dung.
   - Đủ 6 kỹ năng: Reference, Opposite, Closest, Main idea, Details, True/Not True/Not Mentioned (với 4 nhận định rõ). Mỗi câu điền readingEvidence trích nguyên văn.

Trả về JSON theo schema (passages: 3 đoạn văn, questions: Câu 17..30).`;

  const batch2 = await callGeminiJson<RawBatchResponse>({
    systemInstruction: SYSTEM_BASE,
    prompt: batch2Prompt,
    schema: QUESTION_BATCH_SCHEMA,
    thinkingLevel: 'low',
  });

  const batch3Prompt = `Tạo PHẦN VII và VIII (Câu 31 đến Câu 40, mạch Writing) cho ĐỀ THI VÀO LỚP 10 (tổng 10 câu: 0 nhan_biet, 2 thong_hieu, 8 van_dung):
- Câu 31 (sentence_transformation, thong_hieu) & Câu 32–35 (sentence_transformation, van_dung): Viết lại câu giữ nguyên nghĩa, luân phiên 5 trong 6 chuyên đề: Reported speech, Comparisons, First conditional, Adverbial clause (concession/reason), Wish (chỉ hiện tại), Phrasal verb.
- Câu 36 (sentence_combination, thong_hieu) & Câu 37–40 (sentence_combination, van_dung): Kết hợp 2 câu đơn, luân phiên 5 trong 6 chuyên đề: So/Such...that, Double comparatives, Adverbial clause (time), Relative clause, Adverbial clause (concession/reason), Wish (chỉ hiện tại).
- TUYỆT ĐỐI KHÔNG dùng điều kiện loại 2, loại 3 hoặc wish quá khứ. Mỗi câu ghi transformationSteps chi tiết.

Trả về JSON theo schema (passages: [], questions: Câu 31..40).`;

  const batch3 = await callGeminiJson<RawBatchResponse>({
    systemInstruction: SYSTEM_BASE,
    prompt: batch3Prompt,
    schema: QUESTION_BATCH_SCHEMA,
    thinkingLevel: 'low',
  });

  const q1to16 = normalizeQuestions(batch1.questions || []).slice(0, 16).map((q, idx) => ({
    ...q,
    number: idx + 1,
    strand: 'Language' as const,
    exerciseType: (idx < 2 ? 'pronunciation' : idx < 14 ? 'vocab_grammar' : 'communication') as ExerciseTypeId,
    cognitiveLevel: (idx < 12 ? 'nhan_biet' : idx < 14 ? 'thong_hieu' : 'van_dung') as CognitiveLevel,
    passageId: undefined,
  }));

  const pAnn = batch2.passages?.find((p) => p.id === 'exam_p_ann') || batch2.passages?.[0];
  const pCloze = batch2.passages?.find((p) => p.id === 'exam_p_cloze') || batch2.passages?.[1];
  const pRead = batch2.passages?.find((p) => p.id === 'exam_p_read') || batch2.passages?.[2];
  const passages: ReadingPassage[] = [
    ...(pAnn ? [{ ...pAnn, id: 'exam_p_ann', passageType: 'announcement' as const }] : []),
    ...(pCloze ? [{ ...pCloze, id: 'exam_p_cloze', passageType: 'topic_cloze' as const }] : []),
    ...(pRead ? [{ ...pRead, id: 'exam_p_read', passageType: 'reading_comprehension' as const }] : []),
  ];

  const q17to30 = normalizeQuestions(batch2.questions || []).slice(0, 14).map((q, idx) => {
    const num = 17 + idx;
    const exType: ExerciseTypeId =
      num <= 19 ? 'announcement_cloze' : num <= 24 ? 'topic_cloze' : 'reading_comprehension';
    const pid = num <= 19 ? 'exam_p_ann' : num <= 24 ? 'exam_p_cloze' : 'exam_p_read';
    const cog: CognitiveLevel =
      num === 17 || num === 18 || num === 20 || num === 21
        ? 'nhan_biet'
        : num >= 29
        ? 'van_dung'
        : 'thong_hieu';
    return {
      ...q,
      number: num,
      strand: 'Reading' as const,
      exerciseType: exType,
      cognitiveLevel: cog,
      passageId: pid,
    };
  });

  const q31to40 = normalizeQuestions(batch3.questions || []).slice(0, 10).map((q, idx) => {
    const num = 31 + idx;
    const exType: ExerciseTypeId = num <= 35 ? 'sentence_transformation' : 'sentence_combination';
    const cog: CognitiveLevel = num === 31 || num === 36 ? 'thong_hieu' : 'van_dung';
    return {
      ...q,
      number: num,
      strand: 'Writing' as const,
      exerciseType: exType,
      cognitiveLevel: cog,
      passageId: undefined,
    };
  });

  const allQuestions = [...q1to16, ...q17to30, ...q31to40];

  const bundle: GeneratedQuizBundle = {
    id: `exam_${crypto.randomUUID().slice(0, 8)}`,
    mode: 'practice_exam',
    title: 'Đề luyện thi vào lớp 10 THPT (40 câu · 60 phút)',
    subtitle: 'Ma trận 16–12–12 (Language 16 · Reading 14 · Writing 10)',
    createdAt: new Date().toISOString(),
    passages,
    questions: allQuestions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: allQuestions.length,
      cognitiveCounts: { nhan_biet: 16, thong_hieu: 12, van_dung: 12 },
      strandCounts: { Language: 16, Reading: 14, Writing: 10 },
      answerDistribution: [0, 0, 0, 0],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: Array.from(
      new Set([...testedPart2Grammar, ...allQuestions.map((q) => q.knowledgeTarget)])
    ),
    durationMinutes: 60,
  };

  bundle.validation = validateQuizBundle(bundle, {
    hasThreeYearBank: grounded.hasThreeYearBank,
    sourceExcerpts: grounded.sourceExcerpts,
    attempts: 1,
  });

  if (!bundle.validation.passed) {
    throw new Error(
      `Đề thi AI chưa vượt qua kiểm định ma trận: ${bundle.validation.issues
        .filter((i) => i.severity === 'error')
        .map((i) => i.message)
        .join(' ')}`
    );
  }

  return bundle;
}
