export type AppScreen = 'setup' | 'home' | 'grammar' | 'exercises' | 'exam';

export type CognitiveLevel = 'nhan_biet' | 'thong_hieu' | 'van_dung';

export type KnowledgeStrand = 'Language' | 'Reading' | 'Writing';

export type ExerciseTypeId =
  | 'pronunciation'
  | 'communication'
  | 'vocab_grammar'
  | 'announcement_cloze'
  | 'topic_cloze'
  | 'reading_comprehension'
  | 'sentence_transformation'
  | 'sentence_combination';

export interface TeacherProfile {
  teacherName: string;
  schoolName: string;
  updatedAt: string;
}

export interface KnowledgeItem {
  id: string;
  nameEn: string;
  nameVi: string;
  cefrRange: string;
  isSupplemental?: boolean;
  pedagogicalFocus: 'phonetics' | 'communication' | 'vocabulary' | 'grammar';
  summaryVi: string;
}

export interface KnowledgeTopic {
  id: string;
  nameEn: string;
  nameVi: string;
  isSupplemental?: boolean;
  items: KnowledgeItem[];
}

export interface KnowledgeGroup {
  id: string;
  code: 'phonetics' | 'communication' | 'vocabulary' | 'grammar';
  nameEn: string;
  nameVi: string;
  topics: KnowledgeTopic[];
}

export interface TextbookTopic {
  id: string;
  grade: 8 | 9;
  unitNumber: number;
  nameEn: string;
  nameVi: string;
  keyVocabulary: string[];
  keyGrammar: string[];
}

export interface ExerciseTypeSpec {
  id: ExerciseTypeId;
  order: number;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  defaultPassageCount: number;
  questionsPerPassage: number;
  totalQuestions: number;
  cognitiveTarget: {
    nhan_biet: number;
    thong_hieu: number;
    van_dung: number;
  };
  strand: KnowledgeStrand;
}

export interface LessonDiscoveryQuestion {
  promptVi: string;
  exampleEn: string;
  options: string[];
  correctIndex: number;
  feedbackVi: string;
}

export interface LessonKeyTakeawayRow {
  label: string;
  detail: string;
  example: string;
}

export interface LessonData {
  topicItemId: string;
  titleEn: string;
  titleVi: string;
  pedagogicalFocus: 'phonetics' | 'communication' | 'vocabulary' | 'grammar';
  cefrEstimate: string;
  step1LeadIn: {
    situationVi: string;
    exampleEn: string;
    guidingQuestionsVi: string[];
  };
  step2Discovery: {
    exampleAnalysisVi: string;
    structureComparisonVi: string;
    interactiveQuestion: LessonDiscoveryQuestion;
    ruleConclusionVi: string;
  };
  step3KnowledgeConstruction: {
    conceptVi: string;
    functionVi: string;
    formulasOrPatterns: Array<{ title: string; pattern: string; noteVi: string }>;
    usagesVi: string[];
    signalWordsOrMarkers: string[];
    examples: Array<{ en: string; vi: string; highlightNote?: string }>;
    specialCasesOrExceptionsVi: string[];
    domainSpecificNotesVi: string; // IPA rules / politeness levels / collocations
  };
  step4KeyTakeaways: {
    summaryBulletsVi: string[];
    summaryTable: LessonKeyTakeawayRow[];
    memoryAnchorVi: string;
  };
  step5ExamTips: {
    commonMistakesVi: string[];
    distractorAnalysisVi: string[];
    solvingStepsVi: string[];
    confusableStructuresVi: Array<{ pair: string; distinctionVi: string }>;
  };
}

export interface ReadingPassage {
  id: string;
  title: string;
  passageType: 'announcement' | 'topic_cloze' | 'reading_comprehension';
  topicName: string;
  wordCount: number;
  content: string; // Uses [17] or [1] markers for cloze blanks
}

export interface QuestionItem {
  id: string;
  number: number;
  exerciseType: ExerciseTypeId;
  strand: KnowledgeStrand;
  topic: string;
  knowledgeTarget: string;
  cefrEstimate: 'A1' | 'A2' | 'B1';
  cognitiveLevel: CognitiveLevel;
  instruction: string;
  prompt: string;
  phoneticSegments?: Array<{ word: string; prefix: string; underlined: string; suffix: string }>;
  dialogueLines?: string[];
  options: [string, string, string, string];
  correctIndex: number;
  explanation: {
    correctAnswerSummary: string;
    testedKnowledge: string;
    detailedExplanationVi: string;
    distractorReasonsVi: [string, string, string, string];
    vietnameseTranslation: string;
    memoryRuleOrExample: string;
    readingEvidence?: string;
    ipaBreakdown?: string[];
    dialogueCoherenceNote?: string;
    transformationSteps?: string;
    encouragement: string;
  };
  passageId?: string;
  underlinedPart?: string;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  step: 'structure' | 'matrix' | 'answer' | 'creativity';
  questionNumbers: number[];
  message: string;
}

export interface ValidationReport {
  passed: boolean;
  attempts: number;
  checkedAt: string;
  totalQuestions: number;
  cognitiveCounts: {
    nhan_biet: number;
    thong_hieu: number;
    van_dung: number;
  };
  strandCounts: {
    Language: number;
    Reading: number;
    Writing: number;
  };
  answerDistribution: [number, number, number, number];
  examBankComparisonNote: string;
  issues: ValidationIssue[];
}

export interface GeneratedQuizBundle {
  id: string;
  mode: 'grammar_practice' | 'exercise_type' | 'practice_exam';
  title: string;
  subtitle: string;
  createdAt: string;
  isDemoSample?: boolean;
  passages: ReadingPassage[];
  questions: QuestionItem[];
  validation: ValidationReport;
  testedGrammarTargets: string[];
  durationMinutes?: number;
}

export interface UploadedDocumentInfo {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  category: 'sample_exam' | 'reference';
  status: 'uploading' | 'processing' | 'ready' | 'error';
  progressPercent: number;
  errorMessage?: string;
  extractedCharCount?: number;
  chunkCount?: number;
  detectedAnalysis?: {
    hasSampleExamStructure: boolean;
    detectedQuestionTypes: string[];
    detectedTopics: string[];
    detectedGrammarPoints: string[];
    cognitiveEstimateVi: string;
    summaryVi: string;
    isThreeYearBank?: boolean;
  };
}

export interface QuizAnswerRecord {
  questionId: string;
  questionNumber: number;
  firstSelectedIndex: number;
  isCorrect: boolean;
  answeredAt: number;
}

export interface StrandPerformance {
  strand: KnowledgeStrand;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface CognitivePerformance {
  level: CognitiveLevel;
  labelVi: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface TopicPerformance {
  target: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface QuizResultReport {
  bundleId: string;
  mode: GeneratedQuizBundle['mode'];
  title: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  accuracyPercent: number;
  scoreTenScale: number;
  durationSeconds: number;
  autoSubmitted: boolean;
  strandBreakdown: StrandPerformance[];
  cognitiveBreakdown: CognitivePerformance[];
  topicBreakdown: TopicPerformance[];
  strengthsVi: string[];
  weaknessesVi: string[];
  nextTopicsVi: string[];
  commonErrorsVi: string[];
  wrongQuestions: QuestionItem[];
}
