import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { EXERCISE_TYPE_SPECS, TEXTBOOK_TOPICS } from '../data/curriculumDb';
import { buildSampleExerciseType } from '../data/sampleSeeds';
import {
  ExerciseTypeId,
  GeneratedQuizBundle,
  TeacherProfile,
  UploadedDocumentInfo,
} from '../types/app';
import { requestAiExerciseByType } from '../utils/apiClient';
import { DocumentUploadPanel } from './DocumentUploadPanel';
import { QuizWorkspace } from './QuizWorkspace';

interface ExerciseModuleViewProps {
  profile?: TeacherProfile | null;
  documents: UploadedDocumentInfo[];
  onDocumentsChange: (docs: UploadedDocumentInfo[]) => void;
}

export const ExerciseModuleView: React.FC<ExerciseModuleViewProps> = ({
  profile = null,
  documents,
  onDocumentsChange,
}) => {
  const [selectedTypeId, setSelectedTypeId] = useState<ExerciseTypeId>('vocab_grammar');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(TEXTBOOK_TOPICS[0].id);
  const [quizBundle, setQuizBundle] = useState<GeneratedQuizBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  const activeSpec = useMemo(
    () => EXERCISE_TYPE_SPECS.find((s) => s.id === selectedTypeId) ?? EXERCISE_TYPE_SPECS[0],
    [selectedTypeId]
  );

  const activeTopic = useMemo(
    () => TEXTBOOK_TOPICS.find((t) => t.id === selectedTopicId) ?? TEXTBOOK_TOPICS[0],
    [selectedTopicId]
  );

  const readyDocIds = useMemo(
    () => documents.filter((d) => d.status === 'ready').map((d) => d.id),
    [documents]
  );

  const handleGenerateExercise = async () => {
    if (loading) return;
    setError('');
    setStatusNote('');
    setLoading(true);
    try {
      const bundle = await requestAiExerciseByType(
        {
          typeId: selectedTypeId,
          textbookTopicId: selectedTopicId,
          referenceDocIds: readyDocIds,
        },
        setStatusNote
      );
      setQuizBundle(bundle);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo bộ bài tập AI.');
    } finally {
      setLoading(false);
      setStatusNote('');
    }
  };

  const handleLoadSample = () => {
    setError('');
    setQuizBundle(buildSampleExerciseType(selectedTypeId, selectedTopicId));
  };

  if (quizBundle) {
    return (
      <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <QuizWorkspace
            bundle={quizBundle}
            profile={profile}
            onCreateNew={() => {
              setError('');
              setQuizBundle(null);
            }}
            onGenerateSimilar={handleGenerateExercise}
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
              Học phần 02 · Luyện chuyên sâu 8 dạng bài chuẩn
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102343]">
              DẠNG BÀI TẬP
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Chọn đúng dạng bài thi vào lớp 10 và chủ đề trong sách giáo khoa Global Success 8–9 để AI biên soạn đủ số lượng câu và mức độ nhận thức quy định.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="select-exercise-type" className="block text-xs font-semibold text-[#102343] mb-1.5">
                1. Chọn dạng bài tập (8 dạng chuẩn)
              </label>
              <select
                id="select-exercise-type"
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value as ExerciseTypeId)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
              >
                {EXERCISE_TYPE_SPECS.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.nameVi} ({spec.totalQuestions} câu)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="select-textbook-topic" className="block text-xs font-semibold text-[#102343] mb-1.5">
                2. Chủ đề Global Success 8–9
              </label>
              <select
                id="select-textbook-topic"
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
              >
                <optgroup label="Global Success 9 (Trọng tâm đề thi)">
                  {TEXTBOOK_TOPICS.filter((t) => t.grade === 9).map((t) => (
                    <option key={t.id} value={t.id}>
                      Unit {t.unitNumber}: {t.nameEn} ({t.nameVi})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Global Success 8 (Kiến thức nền bổ trợ)">
                  {TEXTBOOK_TOPICS.filter((t) => t.grade === 8).map((t) => (
                    <option key={t.id} value={t.id}>
                      Unit {t.unitNumber} (Lớp 8): {t.nameEn} ({t.nameVi})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Spec & Cognitive Target Report */}
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#102343]">{activeSpec.nameVi}</p>
              <p className="text-xs font-mono font-semibold text-[#102343] tabular-nums">
                {activeSpec.defaultPassageCount > 0
                  ? `${activeSpec.defaultPassageCount} bài × ${activeSpec.questionsPerPassage} câu = ${activeSpec.totalQuestions} câu`
                  : `${activeSpec.totalQuestions} câu hỏi`}
              </p>
            </div>
            <p className="text-sm text-slate-600">{activeSpec.descriptionVi}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
              <p className="tabular-nums">
                <strong className="text-[#102343]">Phân bổ nhận thức mục tiêu:</strong>{' '}
                {activeSpec.cognitiveTarget.nhan_biet} Nhận biết ·{' '}
                {activeSpec.cognitiveTarget.thong_hieu} Thông hiểu ·{' '}
                {activeSpec.cognitiveTarget.van_dung} Vận dụng
              </p>
              <p>
                <strong className="text-[#102343]">Từ vựng chủ điểm:</strong>{' '}
                {activeTopic.keyVocabulary.slice(0, 6).join(', ')}
              </p>
            </div>
          </div>

          {/* Optional Reference Document Upload */}
          <div className="pt-2 border-t border-slate-100">
            <DocumentUploadPanel
              documents={documents}
              onDocumentsChange={onDocumentsChange}
              title="Tài liệu tham khảo tùy chọn"
              subtitle="Có thể tải thêm đề mẫu hoặc ngân hàng từ vựng riêng để AI bám sát văn phong lớp 9 của trường."
              defaultCategory="reference"
              allowBundledSample={false}
            />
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
                onClick={handleLoadSample}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Mở bộ mẫu ngay
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerateExercise}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ClipboardList className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {loading
                  ? `Đang tạo ${activeSpec.totalQuestions} câu bằng AI...`
                  : `TẠO BÀI TẬP (${activeSpec.totalQuestions} CÂU)`}
              </span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#102343] font-medium text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Xem bộ bài tập mẫu ({activeSpec.totalQuestions} câu)</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
