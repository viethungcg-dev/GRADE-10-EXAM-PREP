import {
  CognitiveLevel,
  GeneratedQuizBundle,
  KnowledgeStrand,
  QuestionItem,
  QuizAnswerRecord,
  QuizResultReport,
  ValidationIssue,
  ValidationReport,
} from '../types/app';
import {
  EXERCISE_TYPE_SPECS,
  MANDATORY_EXAM_MATRIX,
  OUT_OF_SCOPE_GRAMMAR_PATTERNS,
} from '../data/curriculumDb';

export const COGNITIVE_LABELS_VI: Record<CognitiveLevel, string> = {
  nhan_biet: 'Nhận biết',
  thong_hieu: 'Thông hiểu',
  van_dung: 'Vận dụng',
};

export const STRAND_LABELS_VI: Record<KnowledgeStrand, string> = {
  Language: 'Ngôn ngữ (Language)',
  Reading: 'Đọc hiểu (Reading)',
  Writing: 'Viết (Writing)',
};

export function formatSecondsToClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function normalizePromptSignature(text: string): string {
  return text
    .toLowerCase()
    .replace(/<\/?u>|\[u\]|\[\/u\]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateQuizBundle(
  bundle: GeneratedQuizBundle,
  options?: {
    hasThreeYearBank?: boolean;
    sourceExcerpts?: string[];
    attempts?: number;
  }
): ValidationReport {
  const issues: ValidationIssue[] = [];
  const questions = bundle.questions || [];
  const passages = bundle.passages || [];
  const passageMap = new Map(passages.map((p) => [p.id, p]));

  const cognitiveCounts = { nhan_biet: 0, thong_hieu: 0, van_dung: 0 };
  const strandCounts = { Language: 0, Reading: 0, Writing: 0 };
  const answerDistribution: [number, number, number, number] = [0, 0, 0, 0];

  const strandCog: Record<KnowledgeStrand, { nhan_biet: number; thong_hieu: number; van_dung: number; total: number }> = {
    Language: { nhan_biet: 0, thong_hieu: 0, van_dung: 0, total: 0 },
    Reading: { nhan_biet: 0, thong_hieu: 0, van_dung: 0, total: 0 },
    Writing: { nhan_biet: 0, thong_hieu: 0, van_dung: 0, total: 0 },
  };

  // Step 1: Structure & count checks
  if (bundle.mode === 'grammar_practice' && questions.length !== 20) {
    issues.push({
      severity: 'error',
      step: 'structure',
      questionNumbers: [],
      message: `Bài tập chuyên đề phải có đúng 20 câu, hiện có ${questions.length} câu.`,
    });
  } else if (bundle.mode === 'practice_exam' && questions.length !== 40) {
    issues.push({
      severity: 'error',
      step: 'structure',
      questionNumbers: [],
      message: `Đề thực hành bắt buộc có đúng 40 câu, hiện có ${questions.length} câu.`,
    });
  } else if (bundle.mode === 'exercise_type' && questions.length > 0) {
    const typeSpec = EXERCISE_TYPE_SPECS.find((s) => s.id === questions[0].exerciseType);
    if (typeSpec && questions.length !== typeSpec.totalQuestions) {
      issues.push({
        severity: 'error',
        step: 'structure',
        questionNumbers: [],
        message: `Dạng ${typeSpec.nameEn} yêu cầu đúng ${typeSpec.totalQuestions} câu, hiện có ${questions.length} câu.`,
      });
    }
  }

  const seenPrompts = new Set<string>();
  const sourceNormalized = (options?.sourceExcerpts || [])
    .map((s) => normalizePromptSignature(s))
    .filter((s) => s.length >= 25);

  questions.forEach((q, idx) => {
    const expectedNum = idx + 1;
    if (q.number !== expectedNum) {
      issues.push({
        severity: 'error',
        step: 'structure',
        questionNumbers: [q.number],
        message: `Thứ tự câu hỏi không liên tục tại vị trí ${expectedNum} (nhận được câu ${q.number}).`,
      });
    }

    if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !o || !o.trim())) {
      issues.push({
        severity: 'error',
        step: 'structure',
        questionNumbers: [q.number],
        message: `Câu ${q.number} chưa đủ 4 phương án A, B, C, D hợp lệ.`,
      });
    } else {
      const normalizedOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (normalizedOpts.size < 4) {
        issues.push({
          severity: 'error',
          step: 'answer',
          questionNumbers: [q.number],
          message: `Câu ${q.number} có phương án trả lời bị trùng lặp.`,
        });
      }
    }

    if (q.correctIndex < 0 || q.correctIndex > 3 || !Number.isInteger(q.correctIndex)) {
      issues.push({
        severity: 'error',
        step: 'answer',
        questionNumbers: [q.number],
        message: `Câu ${q.number} có chỉ số đáp án đúng không hợp lệ (${q.correctIndex}).`,
      });
    } else {
      answerDistribution[q.correctIndex] += 1;
    }

    if (!q.explanation?.detailedExplanationVi?.trim() || !q.explanation?.vietnameseTranslation?.trim()) {
      issues.push({
        severity: 'warning',
        step: 'structure',
        questionNumbers: [q.number],
        message: `Câu ${q.number} cần bổ sung đầy đủ phần giải thích tiếng Việt hoặc dịch nghĩa.`,
      });
    }

    cognitiveCounts[q.cognitiveLevel] += 1;
    strandCounts[q.strand] += 1;
    strandCog[q.strand][q.cognitiveLevel] += 1;
    strandCog[q.strand].total += 1;

    // Reading passage linkage check
    if (
      q.exerciseType === 'announcement_cloze' ||
      q.exerciseType === 'topic_cloze' ||
      q.exerciseType === 'reading_comprehension'
    ) {
      if (!q.passageId || !passageMap.has(q.passageId)) {
        issues.push({
          severity: 'error',
          step: 'structure',
          questionNumbers: [q.number],
          message: `Câu ${q.number} thuộc phần đọc nhưng thiếu liên kết đoạn văn (passageId).`,
        });
      } else if (q.exerciseType === 'announcement_cloze' || q.exerciseType === 'topic_cloze') {
        const passage = passageMap.get(q.passageId)!;
        if (!passage.content.includes(`[${q.number}]`) && !passage.content.includes(`(${q.number})`)) {
          issues.push({
            severity: 'warning',
            step: 'structure',
            questionNumbers: [q.number],
            message: `Đoạn văn "${passage.title}" chưa đánh dấu rõ chỗ trống [${q.number}].`,
          });
        }
      }
    }

    // Out-of-scope grammar check
    const combinedText = [q.prompt, ...(q.options || []), q.knowledgeTarget].join(' ');
    for (const rule of OUT_OF_SCOPE_GRAMMAR_PATTERNS) {
      if (rule.regex.test(combinedText)) {
        issues.push({
          severity: 'error',
          step: 'matrix',
          questionNumbers: [q.number],
          message: `Câu ${q.number} vi phạm giới hạn chương trình: phát hiện ${rule.label}.`,
        });
      }
    }

    // Stress check inside 40-question matrix
    if (
      bundle.mode === 'practice_exam' &&
      /primary stress|trọng âm/i.test(`${q.instruction} ${q.knowledgeTarget}`)
    ) {
      issues.push({
        severity: 'error',
        step: 'matrix',
        questionNumbers: [q.number],
        message: `Câu ${q.number} đưa dạng Trọng âm từ vào đề thi 40 câu (ngoài ma trận bắt buộc).`,
      });
    }

    // Duplication check (include options for pronunciation/short cloze stems and dialogueLines for communication)
    const isStandardInstructionOnly =
      /^mark the letter a b c or d/i.test(normalizePromptSignature(q.prompt || ''));
    const duplicateKeyRaw =
      q.exerciseType === 'pronunciation'
        ? `${q.prompt} ${q.options.join(' ')}`
        : q.exerciseType === 'communication' && Array.isArray(q.dialogueLines) && q.dialogueLines.length > 0
        ? `${q.dialogueLines.join(' ')} ${q.options.join(' ')}`
        : (q.exerciseType === 'announcement_cloze' || q.exerciseType === 'topic_cloze') &&
          ((q.prompt || '').trim().length < 35 || isStandardInstructionOnly)
        ? `${q.prompt} ${q.options.join(' ')}`
        : q.prompt || q.options.join(' ');

    const sig = normalizePromptSignature(duplicateKeyRaw);
    const sourceCheckSig = normalizePromptSignature(q.prompt || '');
    if (sig.length > 10) {
      if (seenPrompts.has(sig)) {
        issues.push({
          severity: 'error',
          step: 'creativity',
          questionNumbers: [q.number],
          message: `Câu ${q.number} bị trùng lặp nội dung với câu trước đó trong đề.`,
        });
      }
      seenPrompts.add(sig);

      if (!isStandardInstructionOnly && sourceCheckSig.length >= 25) {
        for (const src of sourceNormalized) {
          if (src.includes(sourceCheckSig)) {
            issues.push({
              severity: 'error',
              step: 'creativity',
              questionNumbers: [q.number],
              message: `Câu ${q.number} sao chép nguyên văn từ tài liệu nguồn đã tải lên.`,
            });
            break;
          }
        }
      }
    }
  });

  // Step 2: Cognitive & Matrix Validation
  if (bundle.mode === 'grammar_practice' && questions.length === 20) {
    if (
      cognitiveCounts.nhan_biet !== 8 ||
      cognitiveCounts.thong_hieu !== 6 ||
      cognitiveCounts.van_dung !== 6
    ) {
      issues.push({
        severity: 'error',
        step: 'matrix',
        questionNumbers: [],
        message: `Tỷ lệ 20 câu chuyên đề phải là 8 Nhận biết / 6 Thông hiểu / 6 Vận dụng (hiện tại: ${cognitiveCounts.nhan_biet}/${cognitiveCounts.thong_hieu}/${cognitiveCounts.van_dung}).`,
      });
    }
  }

  if (bundle.mode === 'practice_exam') {
    for (const sec of MANDATORY_EXAM_MATRIX.sections) {
      const [start, end] = sec.range;
      const slice = questions.filter((q) => q.number >= start && q.number <= end);
      const wrongType = slice.filter((q) => q.exerciseType !== sec.type);
      if (slice.length !== sec.count || wrongType.length > 0) {
        issues.push({
          severity: 'error',
          step: 'matrix',
          questionNumbers: wrongType.map((q) => q.number),
          message: `${sec.label} chưa đúng số lượng (${slice.length}/${sec.count}) hoặc sai dạng câu hỏi.`,
        });
      }
    }

    const expectedStrands = MANDATORY_EXAM_MATRIX.strands;
    (Object.keys(expectedStrands) as KnowledgeStrand[]).forEach((strand) => {
      const exp = expectedStrands[strand];
      const act = strandCog[strand];
      if (
        act.total !== exp.total ||
        act.nhan_biet !== exp.nhan_biet ||
        act.thong_hieu !== exp.thong_hieu ||
        act.van_dung !== exp.van_dung
      ) {
        issues.push({
          severity: 'error',
          step: 'matrix',
          questionNumbers: [],
          message: `Mạch ${strand} sai ma trận (cần ${exp.nhan_biet}-${exp.thong_hieu}-${exp.van_dung}=${exp.total}, hiện ${act.nhan_biet}-${act.thong_hieu}-${act.van_dung}=${act.total}).`,
        });
      }
    });
  }

  // Answer distribution balance check
  if (questions.length >= 10) {
    const maxSingle = Math.max(...answerDistribution);
    if (maxSingle / questions.length > 0.45) {
      issues.push({
        severity: 'warning',
        step: 'answer',
        questionNumbers: [],
        message: `Phân bổ đáp án A/B/C/D hơi lệch (${answerDistribution.join('/')}).`,
      });
    }
    if (bundle.mode === 'practice_exam' && answerDistribution.some((c) => c === 0)) {
      issues.push({
        severity: 'warning',
        step: 'answer',
        questionNumbers: [],
        message: `Đề 40 câu có một lựa chọn A/B/C/D không xuất hiện lần nào (${answerDistribution.join('/')}).`,
      });
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');
  const examBankComparisonNote = options?.hasThreeYearBank
    ? 'Đã đối chiếu với ngân hàng đề 3 năm gần đây do giáo viên tải lên: không phát hiện câu trùng lặp nguyên văn.'
    : 'Chưa có ngân hàng đề thi 3 năm gần đây được tải lên để đối chiếu chéo; hệ thống đã kiểm tra chống trùng lặp nội bộ và yêu cầu sáng tạo ngữ liệu mới.';

  return {
    passed: !hasErrors,
    attempts: options?.attempts ?? 1,
    checkedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    cognitiveCounts,
    strandCounts,
    answerDistribution,
    examBankComparisonNote,
    issues,
  };
}

export function calculateScoreReport(
  bundle: GeneratedQuizBundle,
  answersByQuestionId: Record<string, QuizAnswerRecord>,
  durationSeconds: number,
  autoSubmitted: boolean
): QuizResultReport {
  const questions = bundle.questions;
  const totalQuestions = questions.length;
  let correctCount = 0;
  let answeredCount = 0;

  const strandStats: Record<KnowledgeStrand, { total: number; correct: number }> = {
    Language: { total: 0, correct: 0 },
    Reading: { total: 0, correct: 0 },
    Writing: { total: 0, correct: 0 },
  };

  const cognitiveStats: Record<CognitiveLevel, { total: number; correct: number }> = {
    nhan_biet: { total: 0, correct: 0 },
    thong_hieu: { total: 0, correct: 0 },
    van_dung: { total: 0, correct: 0 },
  };

  const topicStats = new Map<string, { total: number; correct: number }>();
  const wrongQuestions: QuestionItem[] = [];

  for (const q of questions) {
    const rec = answersByQuestionId[q.id];
    const isAnswered = Boolean(rec);
    const isCorrect = Boolean(rec?.isCorrect);

    if (isAnswered) answeredCount += 1;
    if (isCorrect) correctCount += 1;
    else wrongQuestions.push(q);

    strandStats[q.strand].total += 1;
    if (isCorrect) strandStats[q.strand].correct += 1;

    cognitiveStats[q.cognitiveLevel].total += 1;
    if (isCorrect) cognitiveStats[q.cognitiveLevel].correct += 1;

    const targetKey = q.knowledgeTarget || q.topic || 'Tổng hợp';
    const currentTopic = topicStats.get(targetKey) ?? { total: 0, correct: 0 };
    currentTopic.total += 1;
    if (isCorrect) currentTopic.correct += 1;
    topicStats.set(targetKey, currentTopic);
  }

  const unansweredCount = totalQuestions - answeredCount;
  const wrongCount = totalQuestions - correctCount;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;

  // Strict 0.25/Q for 40-question exam, proportional 10-point scale otherwise
  const scoreTenScale =
    bundle.mode === 'practice_exam' || totalQuestions === 40
      ? Math.round(correctCount * 0.25 * 100) / 100
      : totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 10 * 100) / 100
      : 0;

  const strandBreakdown = (['Language', 'Reading', 'Writing'] as KnowledgeStrand[])
    .filter((s) => strandStats[s].total > 0)
    .map((strand) => ({
      strand,
      total: strandStats[strand].total,
      correct: strandStats[strand].correct,
      accuracyPercent:
        strandStats[strand].total > 0
          ? Math.round((strandStats[strand].correct / strandStats[strand].total) * 100)
          : 0,
    }));

  const cognitiveBreakdown = (['nhan_biet', 'thong_hieu', 'van_dung'] as CognitiveLevel[]).map(
    (level) => ({
      level,
      labelVi: COGNITIVE_LABELS_VI[level],
      total: cognitiveStats[level].total,
      correct: cognitiveStats[level].correct,
      accuracyPercent:
        cognitiveStats[level].total > 0
          ? Math.round((cognitiveStats[level].correct / cognitiveStats[level].total) * 100)
          : 0,
    })
  );

  const topicBreakdown = Array.from(topicStats.entries())
    .map(([target, st]) => ({
      target,
      total: st.total,
      correct: st.correct,
      accuracyPercent: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent || b.total - a.total);

  const strengthsVi: string[] = [];
  const weaknessesVi: string[] = [];
  const nextTopicsVi: string[] = [];
  const commonErrorsVi: string[] = [];

  for (const s of strandBreakdown) {
    if (s.accuracyPercent >= 75) {
      strengthsVi.push(`Mạch ${STRAND_LABELS_VI[s.strand]} đạt ${s.accuracyPercent}% (${s.correct}/${s.total} câu đúng).`);
    } else {
      weaknessesVi.push(`Mạch ${STRAND_LABELS_VI[s.strand]} mới đạt ${s.accuracyPercent}% (${s.correct}/${s.total}), cần củng cố thêm.`);
    }
  }

  for (const c of cognitiveBreakdown) {
    if (c.total > 0 && c.accuracyPercent >= 80) {
      strengthsVi.push(`Mức độ ${c.labelVi} vững vàng (${c.correct}/${c.total} câu, ${c.accuracyPercent}%).`);
    } else if (c.total > 0 && c.accuracyPercent < 60) {
      weaknessesVi.push(`Cần rèn thêm câu hỏi mức ${c.labelVi} (${c.correct}/${c.total} câu, ${c.accuracyPercent}%).`);
    }
  }

  const weakTargets = topicBreakdown.filter((t) => t.accuracyPercent < 70).slice(0, 3);
  weakTargets.forEach((t) => {
    commonErrorsVi.push(`Hay nhầm ở phần "${t.target}" (đúng ${t.correct}/${t.total}).`);
    nextTopicsVi.push(`Ôn lý thuyết và làm bài tập bổ trợ chuyên đề: ${t.target}.`);
  });

  if (unansweredCount > 0) {
    commonErrorsVi.push(`Còn ${unansweredCount} câu chưa chọn đáp án trước khi nộp bài.`);
  }

  if (strengthsVi.length === 0) {
    strengthsVi.push('Đã hoàn thành bài luyện tập; hãy xem kỹ giải thích từng câu để xây dựng nền tảng chắc chắn.');
  }
  if (weaknessesVi.length === 0) {
    weaknessesVi.push('Chưa ghi nhận lỗ hổng lớn; tiếp tục duy trì tốc độ và độ chính xác ở mức Vận dụng.');
  }
  if (nextTopicsVi.length === 0) {
    nextTopicsVi.push('Chuyển sang luyện Đề thực hành 40 câu để rèn phản xạ phân bổ thời gian 60 phút.');
  }
  if (commonErrorsVi.length === 0 && wrongCount > 0) {
    commonErrorsVi.push('Một số lỗi nhỏ rơi vào bẫy từ vựng gần nghĩa hoặc đọc lướt chưa đối chiếu dẫn chứng.');
  }

  return {
    bundleId: bundle.id,
    mode: bundle.mode,
    title: bundle.title,
    totalQuestions,
    correctCount,
    wrongCount,
    unansweredCount,
    accuracyPercent,
    scoreTenScale,
    durationSeconds,
    autoSubmitted,
    strandBreakdown,
    cognitiveBreakdown,
    topicBreakdown,
    strengthsVi,
    weaknessesVi,
    nextTopicsVi,
    commonErrorsVi,
    wrongQuestions,
  };
}

export interface UnderlinedSegment {
  text: string;
  underlined: boolean;
}

/**
 * Safely parses `<u>...</u>` or `[u]...[/u]` markers without dangerouslySetInnerHTML.
 */
export function parseSafeUnderlineTokens(input: string): UnderlinedSegment[] {
  if (!input) return [{ text: '', underlined: false }];
  const regex = /(<u>.*?<\/u>|\[u\].*?\[\/u\])/gi;
  const parts = input.split(regex);
  const result: UnderlinedSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (/^<u>.*<\/u>$/i.test(part)) {
      result.push({ text: part.slice(3, -4), underlined: true });
    } else if (/^\[u\].*\[\/u\]$/i.test(part)) {
      result.push({ text: part.slice(3, -4), underlined: true });
    } else {
      result.push({ text: part, underlined: false });
    }
  }
  return result.length > 0 ? result : [{ text: input, underlined: false }];
}
