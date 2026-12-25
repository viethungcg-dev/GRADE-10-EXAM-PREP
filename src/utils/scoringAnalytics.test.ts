import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScoreReport,
  formatSecondsToClock,
  parseSafeUnderlineTokens,
  validateQuizBundle,
} from './scoringAnalytics';
import { GeneratedQuizBundle, QuestionItem, QuizAnswerRecord } from '../types/app';
import {
  SAMPLE_PRACTICE_EXAM_40,
  buildSampleTopicQuiz,
  buildSampleExerciseType,
} from '../data/sampleSeeds';
import {
  EXERCISE_TYPE_SPECS,
  KNOWLEDGE_GROUPS,
  MANDATORY_EXAM_MATRIX,
} from '../data/curriculumDb';

function makeQuestion(overrides: Partial<QuestionItem> & { number: number }): QuestionItem {
  return {
    id: `q_${overrides.number}`,
    number: overrides.number,
    exerciseType: overrides.exerciseType || 'vocab_grammar',
    strand: overrides.strand || 'Language',
    topic: overrides.topic || 'City Life',
    knowledgeTarget: overrides.knowledgeTarget || 'Present simple',
    cefrEstimate: overrides.cefrEstimate || 'A2',
    cognitiveLevel: overrides.cognitiveLevel || 'nhan_biet',
    instruction: overrides.instruction || 'Choose the correct answer.',
    prompt: overrides.prompt || `Sample question prompt number ${overrides.number} ______ here.`,
    options: overrides.options || ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndex: overrides.correctIndex ?? (overrides.number - 1) % 4,
    explanation: {
      correctAnswerSummary: 'Đáp án đúng là A.',
      testedKnowledge: overrides.knowledgeTarget || 'Present simple',
      detailedExplanationVi: 'Giải thích chi tiết bằng tiếng Việt.',
      distractorReasonsVi: ['Lý do A', 'Lý do B', 'Lý do C', 'Lý do D'],
      vietnameseTranslation: 'Dịch nghĩa câu tiếng Anh sang tiếng Việt.',
      memoryRuleOrExample: 'Quy tắc cần nhớ.',
      encouragement: 'Làm tốt lắm!',
    },
    passageId: overrides.passageId,
  };
}

function makeValid40ExamBundle(): GeneratedQuizBundle {
  const passages = [
    {
      id: 'p_ann',
      title: 'School Announcement',
      passageType: 'announcement' as const,
      topicName: 'Local Community',
      wordCount: 105,
      content: 'Notice about community event [17] and [18] and [19].',
    },
    {
      id: 'p_cloze',
      title: 'Green Living',
      passageType: 'topic_cloze' as const,
      topicName: 'Planet Earth',
      wordCount: 165,
      content: 'Text with blanks [20], [21], [22], [23], and [24].',
    },
    {
      id: 'p_read',
      title: 'Urban Transport',
      passageType: 'reading_comprehension' as const,
      topicName: 'City Life',
      wordCount: 190,
      content: 'Full reading passage about metro systems and city life.',
    },
  ];

  const questions: QuestionItem[] = [];
  // Language: 16 total -> 12 NB, 2 TH, 2 VD
  // Q1-2 Pronunciation (NB)
  questions.push(makeQuestion({ number: 1, exerciseType: 'pronunciation', strand: 'Language', cognitiveLevel: 'nhan_biet' }));
  questions.push(makeQuestion({ number: 2, exerciseType: 'pronunciation', strand: 'Language', cognitiveLevel: 'nhan_biet' }));
  // Q3-14 Vocab & Grammar (12 Qs: 10 NB, 2 TH)
  for (let n = 3; n <= 12; n++) {
    questions.push(makeQuestion({ number: n, exerciseType: 'vocab_grammar', strand: 'Language', cognitiveLevel: 'nhan_biet' }));
  }
  questions.push(makeQuestion({ number: 13, exerciseType: 'vocab_grammar', strand: 'Language', cognitiveLevel: 'thong_hieu' }));
  questions.push(makeQuestion({ number: 14, exerciseType: 'vocab_grammar', strand: 'Language', cognitiveLevel: 'thong_hieu' }));
  // Q15-16 Communication (2 VD)
  questions.push(makeQuestion({ number: 15, exerciseType: 'communication', strand: 'Language', cognitiveLevel: 'van_dung' }));
  questions.push(makeQuestion({ number: 16, exerciseType: 'communication', strand: 'Language', cognitiveLevel: 'van_dung' }));

  // Reading: 14 total -> 4 NB, 8 TH, 2 VD
  // Q17-19 Announcement (2 NB, 1 TH)
  questions.push(makeQuestion({ number: 17, exerciseType: 'announcement_cloze', strand: 'Reading', cognitiveLevel: 'nhan_biet', passageId: 'p_ann' }));
  questions.push(makeQuestion({ number: 18, exerciseType: 'announcement_cloze', strand: 'Reading', cognitiveLevel: 'nhan_biet', passageId: 'p_ann' }));
  questions.push(makeQuestion({ number: 19, exerciseType: 'announcement_cloze', strand: 'Reading', cognitiveLevel: 'thong_hieu', passageId: 'p_ann' }));
  // Q20-24 Cloze (2 NB, 3 TH)
  questions.push(makeQuestion({ number: 20, exerciseType: 'topic_cloze', strand: 'Reading', cognitiveLevel: 'nhan_biet', passageId: 'p_cloze' }));
  questions.push(makeQuestion({ number: 21, exerciseType: 'topic_cloze', strand: 'Reading', cognitiveLevel: 'nhan_biet', passageId: 'p_cloze' }));
  questions.push(makeQuestion({ number: 22, exerciseType: 'topic_cloze', strand: 'Reading', cognitiveLevel: 'thong_hieu', passageId: 'p_cloze' }));
  questions.push(makeQuestion({ number: 23, exerciseType: 'topic_cloze', strand: 'Reading', cognitiveLevel: 'thong_hieu', passageId: 'p_cloze' }));
  questions.push(makeQuestion({ number: 24, exerciseType: 'topic_cloze', strand: 'Reading', cognitiveLevel: 'thong_hieu', passageId: 'p_cloze' }));
  // Q25-30 Reading Comprehension (4 TH, 2 VD)
  for (let n = 25; n <= 28; n++) {
    questions.push(makeQuestion({ number: n, exerciseType: 'reading_comprehension', strand: 'Reading', cognitiveLevel: 'thong_hieu', passageId: 'p_read' }));
  }
  questions.push(makeQuestion({ number: 29, exerciseType: 'reading_comprehension', strand: 'Reading', cognitiveLevel: 'van_dung', passageId: 'p_read' }));
  questions.push(makeQuestion({ number: 30, exerciseType: 'reading_comprehension', strand: 'Reading', cognitiveLevel: 'van_dung', passageId: 'p_read' }));

  // Writing: 10 total -> 0 NB, 2 TH, 8 VD
  // Q31-35 Transformation (1 TH, 4 VD)
  questions.push(makeQuestion({ number: 31, exerciseType: 'sentence_transformation', strand: 'Writing', cognitiveLevel: 'thong_hieu' }));
  for (let n = 32; n <= 35; n++) {
    questions.push(makeQuestion({ number: n, exerciseType: 'sentence_transformation', strand: 'Writing', cognitiveLevel: 'van_dung' }));
  }
  // Q36-40 Combination (1 TH, 4 VD)
  questions.push(makeQuestion({ number: 36, exerciseType: 'sentence_combination', strand: 'Writing', cognitiveLevel: 'thong_hieu' }));
  for (let n = 37; n <= 40; n++) {
    questions.push(makeQuestion({ number: n, exerciseType: 'sentence_combination', strand: 'Writing', cognitiveLevel: 'van_dung' }));
  }

  const bundle: GeneratedQuizBundle = {
    id: 'exam_test_1',
    mode: 'practice_exam',
    title: 'Đề thi thử 40 câu',
    subtitle: 'Ma trận 16-12-12',
    createdAt: new Date().toISOString(),
    passages,
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: 40,
      cognitiveCounts: MANDATORY_EXAM_MATRIX.cognitiveTotals,
      strandCounts: { Language: 16, Reading: 14, Writing: 10 },
      answerDistribution: [10, 10, 10, 10],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: ['Present simple'],
    durationMinutes: 60,
  };
  return bundle;
}

test('formatSecondsToClock formats minutes and seconds accurately', () => {
  assert.equal(formatSecondsToClock(3600), '60:00');
  assert.equal(formatSecondsToClock(599), '09:59');
  assert.equal(formatSecondsToClock(0), '00:00');
  assert.equal(formatSecondsToClock(-10), '00:00');
});

test('parseSafeUnderlineTokens parses <u> and [u] safely without HTML injection', () => {
  const tokens = parseSafeUnderlineTokens('m<u>a</u>ny and [u]ch[/u]air');
  assert.deepEqual(tokens, [
    { text: 'm', underlined: false },
    { text: 'a', underlined: true },
    { text: 'ny and ', underlined: false },
    { text: 'ch', underlined: true },
    { text: 'air', underlined: false },
  ]);
});

test('validateQuizBundle passes strict 40-question 16-12-12 exam matrix', () => {
  const exam = makeValid40ExamBundle();
  const report = validateQuizBundle(exam);
  assert.equal(report.passed, true);
  assert.equal(report.totalQuestions, 40);
  assert.deepEqual(report.cognitiveCounts, { nhan_biet: 16, thong_hieu: 12, van_dung: 12 });
  assert.deepEqual(report.strandCounts, { Language: 16, Reading: 14, Writing: 10 });
});

test('validateQuizBundle catches out-of-scope Conditional Type 2 and Wish about past', () => {
  const exam = makeValid40ExamBundle();
  exam.questions[4] = makeQuestion({
    number: 5,
    exerciseType: 'vocab_grammar',
    strand: 'Language',
    cognitiveLevel: 'nhan_biet',
    prompt: 'If I were a bird, I would fly home immediately.',
  });
  exam.questions[5] = makeQuestion({
    number: 6,
    exerciseType: 'vocab_grammar',
    strand: 'Language',
    cognitiveLevel: 'nhan_biet',
    prompt: 'She wishes she had studied harder for the test yesterday.',
  });

  const report = validateQuizBundle(exam);
  assert.equal(report.passed, false);
  const matrixErrors = report.issues.filter((i) => i.severity === 'error' && i.step === 'matrix');
  assert.ok(matrixErrors.some((i) => i.questionNumbers.includes(5)));
  assert.ok(matrixErrors.some((i) => i.questionNumbers.includes(6)));
});

test('validateQuizBundle enforces 8-6-6 cognitive split on 20-question grammar practice', () => {
  const questions: QuestionItem[] = [];
  for (let i = 1; i <= 20; i++) {
    const cognitiveLevel = i <= 8 ? 'nhan_biet' : i <= 14 ? 'thong_hieu' : 'van_dung';
    questions.push(makeQuestion({ number: i, cognitiveLevel }));
  }
  const bundle: GeneratedQuizBundle = {
    id: 'g_20',
    mode: 'grammar_practice',
    title: 'Grammar Practice',
    subtitle: 'Present simple',
    createdAt: new Date().toISOString(),
    passages: [],
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: 20,
      cognitiveCounts: { nhan_biet: 8, thong_hieu: 6, van_dung: 6 },
      strandCounts: { Language: 20, Reading: 0, Writing: 0 },
      answerDistribution: [5, 5, 5, 5],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: ['Present simple'],
  };

  assert.equal(validateQuizBundle(bundle).passed, true);

  // Break the 8-6-6 split
  bundle.questions[19].cognitiveLevel = 'nhan_biet';
  const broken = validateQuizBundle(bundle);
  assert.equal(broken.passed, false);
});

test('calculateScoreReport computes 0.25 pts/Q on 40-Q exam using locked first attempts', () => {
  const exam = makeValid40ExamBundle();
  const answers: Record<string, QuizAnswerRecord> = {};
  // Answer first 30 questions correctly, 5 wrongly, leave 5 unanswered
  for (let i = 0; i < 30; i++) {
    const q = exam.questions[i];
    answers[q.id] = {
      questionId: q.id,
      questionNumber: q.number,
      firstSelectedIndex: q.correctIndex,
      isCorrect: true,
      answeredAt: Date.now(),
    };
  }
  for (let i = 30; i < 35; i++) {
    const q = exam.questions[i];
    answers[q.id] = {
      questionId: q.id,
      questionNumber: q.number,
      firstSelectedIndex: (q.correctIndex + 1) % 4,
      isCorrect: false,
      answeredAt: Date.now(),
    };
  }

  const report = calculateScoreReport(exam, answers, 2400, false);
  assert.equal(report.correctCount, 30);
  assert.equal(report.unansweredCount, 5);
  assert.equal(report.wrongCount, 10); // 5 wrong + 5 unanswered
  assert.equal(report.scoreTenScale, 7.5);
  assert.equal(report.accuracyPercent, 75);
  assert.equal(report.wrongQuestions.length, 10);
});

test('SAMPLE_PRACTICE_EXAM_40 passes strict 16-12-12 matrix validation', () => {
  const report = validateQuizBundle(SAMPLE_PRACTICE_EXAM_40);
  assert.equal(report.passed, true, `Issues: ${report.issues.map((i) => i.message).join('; ')}`);
  assert.equal(report.totalQuestions, 40);
  assert.deepEqual(report.cognitiveCounts, { nhan_biet: 16, thong_hieu: 12, van_dung: 12 });
  assert.deepEqual(report.strandCounts, { Language: 16, Reading: 14, Writing: 10 });
});

test('buildSampleTopicQuiz produces valid 20-question 8-6-6 practice bundle', () => {
  const topicQuiz = buildSampleTopicQuiz('g_cond_type1');
  const report = validateQuizBundle(topicQuiz);
  assert.equal(report.passed, true, `Issues: ${report.issues.map((i) => i.message).join('; ')}`);
  assert.equal(report.totalQuestions, 20);
  assert.deepEqual(report.cognitiveCounts, { nhan_biet: 8, thong_hieu: 6, van_dung: 6 });
});

test('buildSampleExerciseType produces valid non-duplicate bundles for all 8 exercise types', () => {
  for (const spec of EXERCISE_TYPE_SPECS) {
    const bundle = buildSampleExerciseType(spec.id, 'gs9_u1');
    const report = validateQuizBundle(bundle);
    assert.equal(
      report.passed,
      true,
      `Type ${spec.id} failed: ${report.issues.map((i) => i.message).join('; ')}`
    );
    assert.equal(report.totalQuestions, spec.totalQuestions, `Count mismatch for ${spec.id}`);
    assert.equal(bundle.passages.length, spec.defaultPassageCount, `Passage count mismatch for ${spec.id}`);
  }
});

test('buildSampleTopicQuiz matches domain for phonetics, communication, vocabulary, and grammar', () => {
  for (const group of KNOWLEDGE_GROUPS) {
    const firstItem = group.topics[0]?.items[0];
    assert.ok(firstItem, `Missing first item for group ${group.id}`);
    const quiz = buildSampleTopicQuiz(firstItem.id);
    const report = validateQuizBundle(quiz);
    assert.equal(
      report.passed,
      true,
      `Group ${group.id} failed: ${report.issues.map((i) => i.message).join('; ')}`
    );
    assert.equal(report.totalQuestions, 20);
    assert.deepEqual(report.cognitiveCounts, { nhan_biet: 8, thong_hieu: 6, van_dung: 6 });
    if (group.id === 'phonetics') {
      assert.equal(quiz.questions[0].exerciseType, 'pronunciation');
    } else if (group.id === 'communication') {
      assert.equal(quiz.questions[0].exerciseType, 'communication');
    } else if (group.id === 'grammar') {
      assert.notEqual(quiz.questions[0].exerciseType, 'pronunciation');
      assert.notEqual(quiz.questions[0].exerciseType, 'communication');
    }
  }
});
