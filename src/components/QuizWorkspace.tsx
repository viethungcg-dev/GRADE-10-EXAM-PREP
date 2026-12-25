import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import {
  GeneratedQuizBundle,
  QuestionItem,
  QuizAnswerRecord,
  QuizResultReport,
  TeacherProfile,
} from '../types/app';
import { downloadQuizBundlePdf } from '../utils/apiClient';
import {
  calculateScoreReport,
  COGNITIVE_LABELS_VI,
  formatSecondsToClock,
} from '../utils/scoringAnalytics';
import { PassageTextRenderer, RichQuestionText } from './RichTextRenderer';
import { ResultAnalyticsView } from './ResultAnalyticsView';

interface QuizWorkspaceProps {
  bundle: GeneratedQuizBundle;
  profile?: TeacherProfile | null;
  onCreateNew: () => void;
  onGenerateSimilar: () => void;
  onRetryLesson?: () => void;
  isGenerating?: boolean;
  statusNote?: string;
  generationError?: string;
}

export const QuizWorkspace: React.FC<QuizWorkspaceProps> = ({
  bundle,
  profile = null,
  onCreateNew,
  onGenerateSimilar,
  onRetryLesson,
  isGenerating = false,
  statusNote = '',
  generationError = '',
}) => {
  const [activeBundle, setActiveBundle] = useState<GeneratedQuizBundle>(bundle);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswerRecord>>({});
  const [mockExamMode, setMockExamMode] = useState(false);
  const [report, setReport] = useState<QuizResultReport | null>(null);
  const [downloadingQuizPdf, setDownloadingQuizPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const isTimedExam = activeBundle.mode === 'practice_exam' && (activeBundle.durationMinutes ?? 0) > 0;
  const totalSeconds = (activeBundle.durationMinutes ?? 60) * 60;

  const [examStarted, setExamStarted] = useState(!isTimedExam);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;

  // Reset workspace when parent passes a brand new bundle
  useEffect(() => {
    setActiveBundle(bundle);
    setCurrentIndex(0);
    setAnswers({});
    setReport(null);
    setMockExamMode(false);
    const timed = bundle.mode === 'practice_exam' && (bundle.durationMinutes ?? 0) > 0;
    setExamStarted(!timed);
    setSecondsLeft((bundle.durationMinutes ?? 60) * 60);
    setElapsedSeconds(0);
  }, [bundle]);

  // Countdown timer strictly runs ONLY after user clicks "BẮT ĐẦU LÀM BÀI"
  useEffect(() => {
    if (!examStarted || report) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (isTimedExam) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            const finalReport = calculateScoreReport(
              activeBundle,
              answersRef.current,
              totalSeconds,
              true
            );
            setReport(finalReport);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [examStarted, report, isTimedExam, activeBundle, totalSeconds]);

  const currentQuestion: QuestionItem | undefined = activeBundle.questions[currentIndex];
  const passageMap = useMemo(
    () => new Map(activeBundle.passages.map((p) => [p.id, p])),
    [activeBundle.passages]
  );
  const activePassage = currentQuestion?.passageId
    ? passageMap.get(currentQuestion.passageId)
    : undefined;

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = activeBundle.questions.length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || report) return;
    // Lock first attempt strictly for scoring
    if (answers[currentQuestion.id]) return;

    const record: QuizAnswerRecord = {
      questionId: currentQuestion.id,
      questionNumber: currentQuestion.number,
      firstSelectedIndex: optionIndex,
      isCorrect: optionIndex === currentQuestion.correctIndex,
      answeredAt: Date.now(),
    };
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: record,
    }));
  };

  const handleSubmitQuiz = (auto = false) => {
    const finalReport = calculateScoreReport(
      activeBundle,
      answers,
      isTimedExam ? totalSeconds - secondsLeft : elapsedSeconds,
      auto
    );
    setReport(finalReport);
  };

  const handleResetSameSet = () => {
    setAnswers({});
    setCurrentIndex(0);
    setReport(null);
    setElapsedSeconds(0);
    setSecondsLeft(totalSeconds);
    setExamStarted(!isTimedExam);
  };

  const handlePracticeWrong = () => {
    if (!report || report.wrongQuestions.length === 0) return;
    const wrongIds = new Set(report.wrongQuestions.map((q) => q.id));
    const retryQuestions = report.wrongQuestions.map((q, idx) => ({
      ...q,
      number: idx + 1,
    }));
    const retryPassageIds = new Set(retryQuestions.map((q) => q.passageId).filter(Boolean));
    const retryPassages = activeBundle.passages.filter((p) => retryPassageIds.has(p.id));

    setActiveBundle({
      ...activeBundle,
      id: `${activeBundle.id}_retry_${Date.now()}`,
      mode: 'exercise_type',
      title: `Luyện lại ${wrongIds.size} câu chưa đúng`,
      subtitle: `${activeBundle.title} · Chế độ rà soát lỗi sai`,
      questions: retryQuestions,
      passages: retryPassages,
      durationMinutes: undefined,
    });
    setAnswers({});
    setCurrentIndex(0);
    setReport(null);
    setMockExamMode(false);
    setExamStarted(true);
    setElapsedSeconds(0);
  };

  const handleDownloadQuizPdf = async () => {
    if (downloadingQuizPdf) return;
    setPdfError('');
    setDownloadingQuizPdf(true);
    try {
      await downloadQuizBundlePdf(activeBundle, profile);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Không thể xuất tệp PDF.');
    } finally {
      setDownloadingQuizPdf(false);
    }
  };

  // Pre-start briefing screen for 60-minute Practice Exam
  if (isTimedExam && !examStarted && !report) {
    return (
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Sẵn sàng làm bài · Không tính thời gian AI tạo đề
          </p>
          <h2 className="font-display text-2xl font-bold text-[#102343]">
            {activeBundle.title}
          </h2>
          <p className="text-sm text-slate-600">{activeBundle.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <p className="text-xs text-slate-500 mb-1">Thời gian quy định</p>
            <p className="font-mono text-xl font-bold text-[#102343] tabular-nums">60 phút (60:00)</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <p className="text-xs text-slate-500 mb-1">Số lượng câu hỏi</p>
            <p className="font-mono text-xl font-bold text-[#102343] tabular-nums">
              {activeBundle.questions.length} câu · 0,25 điểm/câu
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <p className="text-xs text-slate-500 mb-1">Kiểm định ma trận 16–12–12</p>
            <p className="text-sm font-semibold text-[#16A34A] flex items-center gap-1.5 mt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Language {activeBundle.validation.strandCounts.Language} · Reading{' '}
                {activeBundle.validation.strandCounts.Reading} · Writing{' '}
                {activeBundle.validation.strandCounts.Writing}
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-2">
          <p className="font-semibold text-[#102343]">Ghi chú đối chiếu ngân hàng đề:</p>
          <p>{activeBundle.validation.examBankComparisonNote}</p>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#102343]">Chế độ hiển thị đáp án khi làm bài</p>
            <p className="text-xs text-slate-600 mt-0.5">
              Mặc định chấm và giải thích ngay sau mỗi câu (khóa điểm ở lần chọn đầu tiên). Bật Chế độ Thi thử để ẩn đáp án đến khi nộp bài.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={mockExamMode}
            onClick={() => setMockExamMode((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer shrink-0 min-h-[44px] ${
              mockExamMode
                ? 'bg-[#102343] text-white border-[#102343]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {mockExamMode ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            <span>{mockExamMode ? 'Chế độ Thi thử: BẬT' : 'Chế độ Chấm ngay: BẬT'}</span>
          </button>
        </div>

        {pdfError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-4 py-3 text-xs sm:text-sm text-[#DC2626]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{pdfError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setExamStarted(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white font-semibold text-base px-6 py-3.5 transition-colors cursor-pointer min-h-[48px]"
          >
            <Clock className="w-5 h-5" aria-hidden="true" />
            <span>BẮT ĐẦU LÀM BÀI</span>
          </button>
          <button
            type="button"
            disabled={downloadingQuizPdf}
            onClick={handleDownloadQuizPdf}
            className="inline-flex items-center gap-2 rounded-xl border border-[#102343] bg-white hover:bg-slate-50 disabled:opacity-60 text-[#102343] font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[48px]"
          >
            {downloadingQuizPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{downloadingQuizPdf ? 'Đang xuất PDF...' : 'Tải đề & đáp án (PDF)'}</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm px-4 py-3 transition-colors cursor-pointer min-h-[48px]"
          >
            <span>Quay lại tạo đề khác</span>
          </button>
        </div>
      </section>
    );
  }

  // Final Result Analytics View
  if (report) {
    return (
      <div className="space-y-6">
        <ResultAnalyticsView
          bundle={activeBundle}
          report={report}
          answers={answers}
          profile={profile}
          onRetryLesson={onRetryLesson}
          onPracticeWrongQuestions={handlePracticeWrong}
          onGenerateSimilar={onGenerateSimilar}
          onCreateNew={onCreateNew}
          isGenerating={isGenerating}
          statusNote={statusNote}
          generationError={generationError}
        />

        {/* Review All Questions Section */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-display text-lg font-bold text-[#102343] mb-4">
            Xem lại toàn bộ đáp án & giải thích chi tiết
          </h3>
          <div className="space-y-6">
            {activeBundle.questions.map((q) => {
              const rec = answers[q.id];
              const userIdx = rec?.firstSelectedIndex;
              const isRight = rec?.isCorrect ?? false;
              const letters = ['A', 'B', 'C', 'D'];
              return (
                <article key={q.id} className="pt-5 first:pt-0 border-t first:border-t-0 border-slate-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-[#102343]">
                      Câu {q.number} · {q.knowledgeTarget} · {COGNITIVE_LABELS_VI[q.cognitiveLevel]}
                    </p>
                    {rec ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isRight ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {isRight ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Đúng (Chọn {letters[userIdx]})</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>
                              Sai (Chọn {letters[userIdx]}, Đáp án {letters[q.correctIndex]})
                            </span>
                          </>
                        )}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        Chưa trả lời · Đáp án đúng: {letters[q.correctIndex]}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-800">
                    <RichQuestionText text={q.prompt} />
                  </p>
                  <p className="text-xs font-medium text-[#102343]">
                    Đáp án đúng: <RichQuestionText text={q.explanation.correctAnswerSummary} />
                  </p>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">
                    <strong className="text-[#102343]">Giải thích: </strong>
                    <RichQuestionText text={q.explanation.detailedExplanationVi} />
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const currentAnswer = answers[currentQuestion.id];
  const showFeedback = Boolean(currentAnswer) && !mockExamMode;
  const letters = ['A', 'B', 'C', 'D'] as const;

  const isWarning10m = isTimedExam && secondsLeft <= 600 && secondsLeft > 300;
  const isWarning5m = isTimedExam && secondsLeft <= 300;

  return (
    <div className="space-y-5">
      {/* Quiz Top Toolbar: Progress Bar + Timer + Mode Toggle */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#102343]">
              {activeBundle.title}
            </h2>
            <p className="text-xs text-slate-500">
              {activeBundle.isDemoSample ? 'Bộ mẫu tham khảo · ' : ''}
              {activeBundle.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isTimedExam && (
              <div
                data-testid="exam-timer"
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono text-base font-bold tabular-nums ${
                  isWarning5m
                    ? 'bg-red-50 border-[#DC2626] text-[#DC2626]'
                    : isWarning10m
                    ? 'bg-amber-50 border-amber-500 text-amber-800'
                    : 'bg-slate-50 border-slate-200 text-[#102343]'
                }`}
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>{formatSecondsToClock(secondsLeft)}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMockExamMode((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer min-h-[38px]"
            >
              {mockExamMode ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{mockExamMode ? 'Đang ẩn đáp án (Thi thử)' : 'Chấm ngay từng câu'}</span>
            </button>

            <button
              type="button"
              disabled={downloadingQuizPdf}
              onClick={handleDownloadQuizPdf}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#102343]/30 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-[#102343] cursor-pointer min-h-[38px]"
            >
              {downloadingQuizPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{downloadingQuizPdf ? 'Đang xuất...' : 'Tải đề (PDF)'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSubmitQuiz(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[38px]"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Nộp bài ({answeredCount}/{totalQuestions})</span>
            </button>
          </div>
        </div>

        {pdfError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-3.5 py-2 text-xs text-[#DC2626]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{pdfError}</span>
          </div>
        )}

        {/* Time alerts */}
        {(isWarning10m || isWarning5m) && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium ${
              isWarning5m ? 'bg-red-50 text-[#DC2626]' : 'bg-amber-50 text-amber-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isWarning5m
                ? 'Còn dưới 5 phút! Hãy rà soát nhanh các câu chưa chọn đáp án.'
                : 'Còn 10 phút làm bài. Hệ thống sẽ tự động nộp bài khi đồng hồ về 00:00.'}
            </span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
            <span>
              Tiến độ làm bài: <strong>{answeredCount}/{totalQuestions} câu</strong> ({progressPercent}%)
            </span>
            <span>
              Câu hiện tại: <strong>{currentQuestion.number}/{totalQuestions}</strong>
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#102343] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Question & Optional Passage Split View */}
      <div className={`grid grid-cols-1 gap-5 ${activePassage ? 'lg:grid-cols-12 items-start' : ''}`}>
        {activePassage && (
          <section
            aria-label="Bài đọc tham chiếu"
            className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 lg:sticky lg:top-4 max-h-[650px] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 text-[#102343]">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-base font-bold">{activePassage.title}</h3>
              </div>
              <span className="text-xs text-slate-500 tabular-nums shrink-0">
                {activePassage.wordCount} từ
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Chủ đề: {activePassage.topicName}
            </p>
            <PassageTextRenderer
              text={activePassage.content}
              activeBlankNumber={currentQuestion.number}
            />
          </section>
        )}

        {/* Active Question Card */}
        <section
          aria-label={`Câu hỏi số ${currentQuestion.number}`}
          className={`${activePassage ? 'lg:col-span-6' : ''} bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 space-y-5`}
        >
          {/* Quiet unboxed metadata header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs text-slate-500">
            <span className="font-semibold text-[#102343]">
              Câu {currentQuestion.number} / {totalQuestions}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span>{currentQuestion.knowledgeTarget}</span>
              <span aria-hidden="true">·</span>
              <span>{COGNITIVE_LABELS_VI[currentQuestion.cognitiveLevel]}</span>
              <span aria-hidden="true">·</span>
              <span>CEFR {currentQuestion.cefrEstimate}</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm italic text-slate-500">{currentQuestion.instruction}</p>

          {/* Prompt */}
          <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
            <RichQuestionText text={currentQuestion.prompt} />
          </div>

          {/* Dialogue utterances if Communication ordering */}
          {currentQuestion.dialogueLines && currentQuestion.dialogueLines.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm text-slate-800">
              {currentQuestion.dialogueLines.map((line, i) => (
                <p key={i} className="leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          )}

          {/* 4 Options */}
          <div className="space-y-2.5" role="radiogroup" aria-label={`Các lựa chọn câu ${currentQuestion.number}`}>
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = currentAnswer?.firstSelectedIndex === idx;
              const isCorrectOption = currentQuestion.correctIndex === idx;

              let buttonStyle =
                'border-slate-200 bg-white hover:border-[#102343]/50 hover:bg-slate-50 text-slate-800';
              let statusLabel: React.ReactNode = null;

              if (showFeedback) {
                if (isCorrectOption) {
                  buttonStyle = 'border-[#16A34A] bg-green-50 text-slate-900';
                  statusLabel = (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Đúng</span>
                    </span>
                  );
                } else if (isSelected && !isCorrectOption) {
                  buttonStyle = 'border-[#DC2626] bg-red-50 text-slate-900';
                  statusLabel = (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Sai</span>
                    </span>
                  );
                } else {
                  buttonStyle = 'border-slate-200 bg-slate-50/50 text-slate-500';
                }
              } else if (isSelected) {
                buttonStyle = 'border-[#102343] bg-[#102343]/5 text-[#102343] font-medium';
                statusLabel = (
                  <span className="text-xs font-semibold text-[#102343] shrink-0">Đã chọn</span>
                );
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(currentAnswer)}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-colors min-h-[48px] ${
                    currentAnswer ? 'cursor-default' : 'cursor-pointer'
                  } ${buttonStyle}`}
                >
                  <span className="flex items-start gap-3 text-sm sm:text-base">
                    <span className="font-mono font-bold text-[#102343] shrink-0">
                      {letters[idx]}.
                    </span>
                    <span>
                      <RichQuestionText text={opt} />
                    </span>
                  </span>
                  {statusLabel}
                </button>
              );
            })}
          </div>

          {/* Full 7-Part Vietnamese Explanation Panel (Instant Feedback) */}
          {showFeedback && currentAnswer && (
            <div
              data-testid="instant-explanation"
              className={`rounded-xl border p-4 sm:p-5 space-y-3 text-sm ${
                currentAnswer.isCorrect
                  ? 'border-[#16A34A]/40 bg-green-50/50'
                  : 'border-[#DC2626]/40 bg-red-50/50'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-base">
                {currentAnswer.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" aria-hidden="true" />
                    <span className="text-[#16A34A]">
                      Chính xác! <RichQuestionText text={currentQuestion.explanation.correctAnswerSummary} />
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
                    <span className="text-[#DC2626]">
                      Chưa chính xác · <RichQuestionText text={currentQuestion.explanation.correctAnswerSummary} />
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-2 text-slate-800 leading-relaxed">
                <p>
                  <strong>1. Kiến thức kiểm tra:</strong> {currentQuestion.explanation.testedKnowledge}
                </p>
                <p>
                  <strong>2. Giải thích chi tiết:</strong>{' '}
                  <RichQuestionText text={currentQuestion.explanation.detailedExplanationVi} />
                </p>

                {currentQuestion.explanation.ipaBreakdown &&
                  currentQuestion.explanation.ipaBreakdown.length > 0 && (
                    <p>
                      <strong>Phiên âm IPA đối chiếu:</strong>{' '}
                      <span className="font-mono text-xs sm:text-sm">
                        {currentQuestion.explanation.ipaBreakdown.join(' · ')}
                      </span>
                    </p>
                  )}

                {currentQuestion.explanation.readingEvidence && (
                  <p>
                    <strong>Dẫn chứng trong bài đọc:</strong>{' '}
                    <span className="italic text-[#102343]">
                      <RichQuestionText text={currentQuestion.explanation.readingEvidence} />
                    </span>
                  </p>
                )}

                {currentQuestion.explanation.dialogueCoherenceNote && (
                  <p>
                    <strong>Liên kết hội thoại:</strong>{' '}
                    {currentQuestion.explanation.dialogueCoherenceNote}
                  </p>
                )}

                {currentQuestion.explanation.transformationSteps && (
                  <p>
                    <strong>Các bước biến đổi câu:</strong>{' '}
                    {currentQuestion.explanation.transformationSteps}
                  </p>
                )}

                <div>
                  <p className="font-semibold mb-1">3. Phân tích các phương án:</p>
                  <ul className="space-y-1 pl-4 list-disc text-slate-700">
                    {currentQuestion.explanation.distractorReasonsVi.map((reason, rIdx) => (
                      <li key={rIdx}>
                        <strong>{letters[rIdx]}:</strong> <RichQuestionText text={reason} />
                      </li>
                    ))}
                  </ul>
                </div>

                <p>
                  <strong>4. Dịch nghĩa tiếng Việt:</strong>{' '}
                  {currentQuestion.explanation.vietnameseTranslation}
                </p>
                <p>
                  <strong>5. Quy tắc cần nhớ:</strong>{' '}
                  {currentQuestion.explanation.memoryRuleOrExample}
                </p>
                <p className="text-[#102343] font-medium pt-1">
                  {currentQuestion.explanation.encouragement}
                </p>
              </div>
            </div>
          )}

          {/* Previous / Next Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-sm font-medium text-slate-700 px-4 py-2.5 cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Câu trước</span>
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white text-sm font-semibold px-4 py-2.5 cursor-pointer min-h-[44px]"
              >
                <span>Câu tiếp theo</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSubmitQuiz(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 cursor-pointer min-h-[44px]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Hoàn thành & Nộp bài</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Question Number Palette */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#102343]">
            Bảng điều hướng câu hỏi (1 – {totalQuestions})
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <button
              type="button"
              onClick={handleResetSameSet}
              className="inline-flex items-center gap-1 hover:text-[#102343] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Làm lại từ đầu</span>
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={onGenerateSimilar}
              className="inline-flex items-center gap-1 hover:text-[#102343] disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isGenerating ? 'Đang tạo bộ khác...' : 'Tạo bộ câu hỏi khác'}</span>
            </button>
          </div>
        </div>
        {isGenerating && statusNote && (
          <p className="text-xs font-medium text-[#102343]">{statusNote}</p>
        )}
        {generationError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-3.5 py-2.5 text-xs text-[#DC2626]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{generationError}</span>
          </div>
        )}

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {activeBundle.questions.map((q, idx) => {
            const ans = answers[q.id];
            const isCurrent = idx === currentIndex;
            let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
            if (ans && !mockExamMode) {
              btnStyle = ans.isCorrect
                ? 'border-[#16A34A] bg-green-50 text-[#16A34A] font-semibold'
                : 'border-[#DC2626] bg-red-50 text-[#DC2626] font-semibold';
            } else if (ans && mockExamMode) {
              btnStyle = 'border-[#102343] bg-[#102343]/10 text-[#102343] font-semibold';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Chuyển đến câu ${q.number}`}
                className={`rounded-lg border py-2 text-xs sm:text-sm font-mono tabular-nums transition-colors cursor-pointer min-h-[38px] ${btnStyle} ${
                  isCurrent ? 'ring-2 ring-[#102343] ring-offset-1' : ''
                }`}
              >
                {q.number}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
