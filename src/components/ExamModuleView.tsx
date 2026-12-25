import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { MANDATORY_EXAM_MATRIX } from '../data/curriculumDb';
import { SAMPLE_PRACTICE_EXAM_40 } from '../data/sampleSeeds';
import {
  GeneratedQuizBundle,
  TeacherProfile,
  UploadedDocumentInfo,
} from '../types/app';
import { requestAiPracticeExam } from '../utils/apiClient';
import { DocumentUploadPanel } from './DocumentUploadPanel';
import { QuizWorkspace } from './QuizWorkspace';

interface ExamModuleViewProps {
  profile?: TeacherProfile | null;
  documents: UploadedDocumentInfo[];
  onDocumentsChange: (docs: UploadedDocumentInfo[]) => void;
}

export const ExamModuleView: React.FC<ExamModuleViewProps> = ({
  profile = null,
  documents,
  onDocumentsChange,
}) => {
  const [examBundle, setExamBundle] = useState<GeneratedQuizBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  const readyDocs = useMemo(
    () => documents.filter((d) => d.status === 'ready'),
    [documents]
  );

  const canCreateAiExam = readyDocs.length > 0 && !loading;

  const handleGenerateExam = async () => {
    if (readyDocs.length === 0 || loading) return;
    setError('');
    setStatusNote('');
    setLoading(true);
    try {
      const bundle = await requestAiPracticeExam(
        readyDocs.map((d) => d.id),
        setStatusNote
      );
      setExamBundle(bundle);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể biên soạn đề thi 40 câu.');
    } finally {
      setLoading(false);
      setStatusNote('');
    }
  };

  const handleLoadSampleExam = () => {
    setError('');
    setExamBundle(SAMPLE_PRACTICE_EXAM_40);
  };

  if (examBundle) {
    return (
      <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <QuizWorkspace
            bundle={examBundle}
            profile={profile}
            onCreateNew={() => {
              setError('');
              setExamBundle(null);
            }}
            onGenerateSimilar={
              readyDocs.length > 0 ? handleGenerateExam : handleLoadSampleExam
            }
            isGenerating={loading}
            statusNote={statusNote}
            generationError={error}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Học phần 03 · Chuẩn cấu trúc tuyển sinh lớp 10 (60 phút · 40 câu)
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102343]">
              ĐỀ THỰC HÀNH
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Tải lên đề thi mẫu, khung ma trận hoặc ngân hàng tài liệu ôn thi để hệ thống tạo đề thực hành mới hoàn toàn theo ma trận 16–12–12 (thang 10 điểm, 0,25 điểm/câu).
            </p>
          </div>

          {/* Upload Zone */}
          <DocumentUploadPanel
            documents={documents}
            onDocumentsChange={onDocumentsChange}
            title="Bước 1: Tải lên Đề thi mẫu & Tài liệu tham khảo"
            subtitle="Nút TẠO ĐỀ THI chỉ được mở khóa sau khi có ít nhất 1 tệp ở trạng thái Sẵn sàng. Có thể bấm nút nạp nhanh bộ PDF cấu trúc chuẩn Hải Phòng 2025–2026."
            defaultCategory="sample_exam"
            allowBundledSample={true}
          />

          {/* Mandatory 16-12-12 Matrix Summary */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-2 text-[#102343]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-base font-bold">
                Ma trận chuẩn bắt buộc của Đề thi 40 câu (16–12–12)
              </h2>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[#102343]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Mạch kiến thức</th>
                    <th className="px-4 py-2.5 font-semibold text-right tabular-nums">Nhận biết</th>
                    <th className="px-4 py-2.5 font-semibold text-right tabular-nums">Thông hiểu</th>
                    <th className="px-4 py-2.5 font-semibold text-right tabular-nums">Vận dụng</th>
                    <th className="px-4 py-2.5 font-semibold text-right tabular-nums">Số câu</th>
                    <th className="px-4 py-2.5 font-semibold text-right tabular-nums">Số điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">1. Language (Q1–16)</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">12</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">2</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">2</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">16</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">4,0</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">2. Reading (Q17–30)</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">4</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">8</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">2</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">14</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">3,5</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">3. Writing (Q31–40)</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">0</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">2</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">8</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">10</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">2,5</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold text-[#102343]">
                    <td className="px-4 py-2.5">TỔNG CỘNG (40% · 30% · 30%)</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {MANDATORY_EXAM_MATRIX.cognitiveTotals.nhan_biet}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {MANDATORY_EXAM_MATRIX.cognitiveTotals.thong_hieu}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {MANDATORY_EXAM_MATRIX.cognitiveTotals.van_dung}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">40</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">10,0</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-600">
              Hệ thống tự động kiểm định không trùng lặp câu nguồn, không đưa trọng âm từ vào Q1–2 và tuyệt đối loại trừ Điều kiện loại 2/3 hoặc Wish quá khứ.
            </p>
          </div>

          {loading && statusNote && (
            <p className="text-xs font-medium text-[#102343]">{statusNote}</p>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#DC2626]/30 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={handleLoadSampleExam}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Làm đề mẫu 40 câu
              </button>
            </div>
          )}

          {/* Gate status & Primary CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="text-xs sm:text-sm">
              {readyDocs.length > 0 ? (
                <p className="text-[#16A34A] font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Đã sẵn sàng {readyDocs.length} tài liệu làm căn cứ biên soạn đề thi.</span>
                </p>
              ) : (
                <p className="text-slate-600">
                  Chưa có tài liệu được xử lý. Vui lòng tải lên tệp hoặc nạp bộ cấu trúc mẫu để mở khóa nút TẠO ĐỀ THI.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={!canCreateAiExam}
                onClick={handleGenerateExam}
                className="inline-flex items-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] disabled:bg-slate-300 disabled:text-slate-600 text-white font-semibold text-sm px-5 py-3 transition-colors cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{loading ? 'Đang biên soạn 40 câu...' : 'TẠO ĐỀ THI'}</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleLoadSampleExam}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#102343] font-medium text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Xem đề mẫu 40 câu</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
