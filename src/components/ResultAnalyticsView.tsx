import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  GeneratedQuizBundle,
  QuizAnswerRecord,
  QuizResultReport,
  TeacherProfile,
} from '../types/app';
import {
  downloadQuizBundlePdf,
  downloadResultReportPdf,
} from '../utils/apiClient';
import { formatSecondsToClock, STRAND_LABELS_VI } from '../utils/scoringAnalytics';

interface ResultAnalyticsViewProps {
  bundle: GeneratedQuizBundle;
  report: QuizResultReport;
  answers: Record<string, QuizAnswerRecord>;
  profile?: TeacherProfile | null;
  onRetryLesson?: () => void;
  onPracticeWrongQuestions: () => void;
  onGenerateSimilar: () => void;
  onCreateNew: () => void;
  isGenerating?: boolean;
  statusNote?: string;
  generationError?: string;
}

export const ResultAnalyticsView: React.FC<ResultAnalyticsViewProps> = ({
  bundle,
  report,
  answers,
  profile = null,
  onRetryLesson,
  onPracticeWrongQuestions,
  onGenerateSimilar,
  onCreateNew,
  isGenerating = false,
  statusNote = '',
  generationError = '',
}) => {
  const [downloadingMode, setDownloadingMode] = useState<'result' | 'quiz' | null>(null);
  const [pdfError, setPdfError] = useState('');

  const handleDownloadResultPdf = async () => {
    if (downloadingMode !== null) return;
    setPdfError('');
    setDownloadingMode('result');
    try {
      await downloadResultReportPdf({ bundle, report, answers, profile });
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Không thể xuất báo cáo kết quả PDF.');
    } finally {
      setDownloadingMode(null);
    }
  };

  const handleDownloadQuizPdf = async () => {
    if (downloadingMode !== null) return;
    setPdfError('');
    setDownloadingMode('quiz');
    try {
      await downloadQuizBundlePdf(bundle, profile);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Không thể xuất tệp PDF đề và đáp án.');
    } finally {
      setDownloadingMode(null);
    }
  };
  const scoreColorClass =
    report.scoreTenScale >= 8
      ? 'text-[#16A34A]'
      : report.scoreTenScale >= 5
      ? 'text-[#102343]'
      : 'text-[#DC2626]';

  return (
    <div className="space-y-6">
      {/* Top Score Overview Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Báo cáo kết quả học tập
              {report.autoSubmitted ? ' · Tự động nộp khi hết giờ' : ''}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#102343]">
              {report.title}
            </h2>
            <p className="text-sm text-slate-600">{bundle.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <div>
              <p className="text-xs text-slate-500 mb-1">Điểm số (thang 10)</p>
              <p className={`font-mono text-3xl sm:text-4xl font-bold tabular-nums ${scoreColorClass}`}>
                {report.scoreTenScale.toFixed(2)}
                <span className="text-base font-normal text-slate-400"> / 10</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Độ chính xác</p>
              <p className="font-mono text-2xl font-bold text-[#102343] tabular-nums">
                {report.accuracyPercent}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thời gian làm</span>
              </p>
              <p className="font-mono text-xl font-semibold text-slate-800 tabular-nums">
                {formatSecondsToClock(report.durationSeconds)}
              </p>
            </div>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500 mb-1">Tổng số câu</p>
            <p className="font-mono text-xl font-bold text-[#102343] tabular-nums">
              {report.totalQuestions} câu
            </p>
          </div>
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs text-[#16A34A] font-medium mb-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Số câu đúng</span>
            </p>
            <p className="font-mono text-xl font-bold text-[#16A34A] tabular-nums">
              {report.correctCount} câu
            </p>
          </div>
          <div className="rounded-xl bg-red-50 p-4">
            <p className="text-xs text-[#DC2626] font-medium mb-1 flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Câu sai / Chưa làm</span>
            </p>
            <p className="font-mono text-xl font-bold text-[#DC2626] tabular-nums">
              {report.wrongCount} câu
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500 mb-1">Chưa chọn đáp án</p>
            <p className="font-mono text-xl font-bold text-slate-700 tabular-nums">
              {report.unansweredCount} câu
            </p>
          </div>
        </div>
      </section>

      {/* Strand & Cognitive Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-display text-lg font-bold text-[#102343] mb-4">
            Thống kê theo Mức độ nhận thức
          </h3>
          <div className="space-y-4">
            {report.cognitiveBreakdown.map((c) => (
              <div key={c.level}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-800">{c.labelVi}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {c.correct}/{c.total} câu ({c.accuracyPercent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      c.accuracyPercent >= 75
                        ? 'bg-[#16A34A]'
                        : c.accuracyPercent >= 50
                        ? 'bg-[#102343]'
                        : 'bg-[#DC2626]'
                    }`}
                    style={{ width: `${c.total > 0 ? c.accuracyPercent : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {report.strandBreakdown.length > 0 && (
            <>
              <h4 className="font-display text-base font-bold text-[#102343] mt-6 mb-3 pt-5 border-t border-slate-100">
                Thống kê theo Mạch kiến thức
              </h4>
              <div className="space-y-3">
                {report.strandBreakdown.map((s) => (
                  <div key={s.strand} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 font-medium">
                      {STRAND_LABELS_VI[s.strand]}
                    </span>
                    <span className="font-mono font-semibold text-[#102343] tabular-nums">
                      {s.correct}/{s.total} ({s.accuracyPercent}%)
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Detailed Recommendations */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#16A34A] mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Điểm mạnh nổi bật</span>
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
              {report.strengthsVi.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-display text-lg font-bold text-[#DC2626] mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              <span>Điểm yếu & Lỗi thường gặp</span>
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
              {report.weaknessesVi.map((item, idx) => (
                <li key={`w_${idx}`}>{item}</li>
              ))}
              {report.commonErrorsVi.map((item, idx) => (
                <li key={`e_${idx}`}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-display text-base font-bold text-[#102343] mb-2">
              Đề xuất ôn tập tiếp theo
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
              {report.nextTopicsVi.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Topic-by-Topic Accuracy & Matrix Validation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-display text-lg font-bold text-[#102343] mb-4">
            Độ chính xác theo đơn vị kiến thức
          </h3>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {report.topicBreakdown.map((t) => (
              <div key={t.target} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-800 font-medium">{t.target}</span>
                <span
                  className={`font-mono font-semibold tabular-nums shrink-0 ${
                    t.accuracyPercent >= 75
                      ? 'text-[#16A34A]'
                      : t.accuracyPercent >= 50
                      ? 'text-[#102343]'
                      : 'text-[#DC2626]'
                  }`}
                >
                  {t.correct}/{t.total} ({t.accuracyPercent}%)
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-display text-lg font-bold text-[#102343] mb-3 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
            <span>Kiểm định cấu trúc & ma trận đề</span>
          </h3>
          <div className="space-y-2 text-sm text-slate-700">
            <p>
              Trạng thái kiểm định:{' '}
              <strong className={bundle.validation.passed ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                {bundle.validation.passed ? 'Đạt chuẩn 100%' : 'Cần rà soát lại'}
              </strong>
            </p>
            <p className="tabular-nums">
              Phân bổ nhận thức: Nhận biết {bundle.validation.cognitiveCounts.nhan_biet} · Thông hiểu{' '}
              {bundle.validation.cognitiveCounts.thong_hieu} · Vận dụng{' '}
              {bundle.validation.cognitiveCounts.van_dung}
            </p>
            <p className="tabular-nums">
              Phân bổ đáp án A/B/C/D: {bundle.validation.answerDistribution.join(' / ')}
            </p>
            <p className="text-slate-600 pt-2 border-t border-slate-100">
              {bundle.validation.examBankComparisonNote}
            </p>
          </div>
        </section>
      </div>

      {/* Action Buttons */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        {(generationError || pdfError) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{generationError || pdfError}</span>
          </div>
        )}
        {isGenerating && statusNote && (
          <p className="text-xs font-medium text-[#102343]">{statusNote}</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={downloadingMode !== null || isGenerating}
            onClick={handleDownloadResultPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-60 text-white font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
          >
            {downloadingMode === 'result' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {downloadingMode === 'result'
                ? 'ĐANG XUẤT BÁO CÁO PDF...'
                : 'TẢI KẾT QUẢ & ĐỀ XUẤT (PDF)'}
            </span>
          </button>

          <button
            type="button"
            disabled={downloadingMode !== null || isGenerating}
            onClick={handleDownloadQuizPdf}
            className="inline-flex items-center gap-2 rounded-xl border border-[#102343] bg-white hover:bg-slate-50 disabled:opacity-60 text-[#102343] font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
          >
            {downloadingMode === 'quiz' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {downloadingMode === 'quiz' ? 'ĐANG XUẤT ĐỀ PDF...' : 'TẢI ĐỀ & ĐÁP ÁN (PDF)'}
            </span>
          </button>

          {onRetryLesson && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={onRetryLesson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-[#102343] font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>HỌC LẠI CHUYÊN ĐỀ</span>
            </button>
          )}

          {report.wrongQuestions.length > 0 && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={onPracticeWrongQuestions}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>LUYỆN LẠI CÂU SAI ({report.wrongQuestions.length} câu)</span>
            </button>
          )}

          <button
            type="button"
            disabled={isGenerating}
            onClick={onGenerateSimilar}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] disabled:opacity-60 text-white font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isGenerating ? 'ĐANG TẠO BÀI TƯƠNG TỰ...' : 'TẠO BÀI TƯƠNG TỰ'}</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-[#102343] font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
          >
            <span>TẠO ĐỀ MỚI</span>
          </button>
        </div>
      </section>
    </div>
  );
};
