import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Loader2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { KNOWLEDGE_GROUPS } from '../data/curriculumDb';
import { buildSampleLesson, buildSampleTopicQuiz } from '../data/sampleSeeds';
import { GeneratedQuizBundle, LessonData, TeacherProfile } from '../types/app';
import {
  downloadLessonPdf,
  requestAiLesson,
  requestAiTopicExercises,
} from '../utils/apiClient';
import { QuizWorkspace } from './QuizWorkspace';

interface GrammarModuleViewProps {
  profile?: TeacherProfile | null;
}

export const GrammarModuleView: React.FC<GrammarModuleViewProps> = ({ profile = null }) => {
  const [groupId, setGroupId] = useState(KNOWLEDGE_GROUPS[3].id); // Default to Grammar
  const selectedGroup = useMemo(
    () => KNOWLEDGE_GROUPS.find((g) => g.id === groupId) ?? KNOWLEDGE_GROUPS[0],
    [groupId]
  );

  const [topicId, setTopicId] = useState(selectedGroup.topics[0].id);
  const selectedTopic = useMemo(
    () => selectedGroup.topics.find((t) => t.id === topicId) ?? selectedGroup.topics[0],
    [selectedGroup, topicId]
  );

  const [itemId, setItemId] = useState(selectedTopic.items[0].id);
  const selectedItem = useMemo(
    () => selectedTopic.items.find((i) => i.id === itemId) ?? selectedTopic.items[0],
    [selectedTopic, itemId]
  );

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [discoveryChoice, setDiscoveryChoice] = useState<number | null>(null);
  const [quizBundle, setQuizBundle] = useState<GeneratedQuizBundle | null>(null);

  const [loadingMode, setLoadingMode] = useState<'lesson' | 'quiz' | null>(null);
  const [downloadingLessonPdf, setDownloadingLessonPdf] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  const handleGroupChange = (nextGroupId: string) => {
    setGroupId(nextGroupId);
    const nextGroup = KNOWLEDGE_GROUPS.find((g) => g.id === nextGroupId) ?? KNOWLEDGE_GROUPS[0];
    const firstTopic = nextGroup.topics[0];
    setTopicId(firstTopic.id);
    setItemId(firstTopic.items[0].id);
    setError('');
  };

  const handleTopicChange = (nextTopicId: string) => {
    setTopicId(nextTopicId);
    const nextTopic =
      selectedGroup.topics.find((t) => t.id === nextTopicId) ?? selectedGroup.topics[0];
    setItemId(nextTopic.items[0].id);
    setError('');
  };

  const handleGenerateLesson = async () => {
    if (loadingMode !== null) return;
    setError('');
    setStatusNote('');
    setLoadingMode('lesson');
    setQuizBundle(null);
    try {
      const data = await requestAiLesson(selectedItem.id, setStatusNote);
      setLesson(data);
      setActiveStep(1);
      setDiscoveryChoice(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo bài giảng AI.');
    } finally {
      setLoadingMode(null);
      setStatusNote('');
    }
  };

  const handleLoadSampleLesson = () => {
    setError('');
    setQuizBundle(null);
    setLesson(buildSampleLesson(selectedItem.id));
    setActiveStep(1);
    setDiscoveryChoice(null);
  };

  const handleGenerateQuiz = async () => {
    if (loadingMode !== null) return;
    setError('');
    setStatusNote('');
    setLoadingMode('quiz');
    try {
      const bundle = await requestAiTopicExercises(selectedItem.id, [], setStatusNote);
      setQuizBundle(bundle);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo 20 câu bài tập chuyên đề.');
    } finally {
      setLoadingMode(null);
      setStatusNote('');
    }
  };

  const handleLoadSampleQuiz = () => {
    setError('');
    setQuizBundle(buildSampleTopicQuiz(selectedItem.id));
  };

  const handleDownloadLessonPdf = async () => {
    if (!lesson || downloadingLessonPdf) return;
    setError('');
    setDownloadingLessonPdf(true);
    try {
      await downloadLessonPdf(lesson, profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xuất bài giảng PDF.');
    } finally {
      setDownloadingLessonPdf(false);
    }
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
            onGenerateSimilar={handleGenerateQuiz}
            isGenerating={loadingMode === 'quiz'}
            statusNote={statusNote}
            generationError={error}
            onRetryLesson={() => {
              setError('');
              setQuizBundle(null);
              if (!lesson) handleLoadSampleLesson();
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 py-8 sm:py-10">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Module Header & 3-Level Cascading Selector */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Học phần 01 · Song ngữ Anh – Việt
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102343]">
              CHUYÊN ĐỀ NGỮ PHÁP
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Chọn theo 3 cấp độ để xem bài giảng 5 bước sư phạm hoặc tạo bộ 20 câu hỏi luyện tập chuẩn tỷ lệ 8 Nhận biết – 6 Thông hiểu – 6 Vận dụng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="select-group" className="block text-xs font-semibold text-[#102343] mb-1.5">
                1. Nhóm kiến thức
              </label>
              <select
                id="select-group"
                value={groupId}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
              >
                {KNOWLEDGE_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nameVi} ({g.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="select-topic" className="block text-xs font-semibold text-[#102343] mb-1.5">
                2. Chuyên đề
              </label>
              <select
                id="select-topic"
                value={selectedTopic.id}
                onChange={(e) => handleTopicChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
              >
                {selectedGroup.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nameVi} — {t.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="select-item" className="block text-xs font-semibold text-[#102343] mb-1.5">
                3. Nội dung kiến thức cụ thể
              </label>
              <select
                id="select-item"
                value={selectedItem.id}
                onChange={(e) => setItemId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
              >
                {selectedTopic.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nameVi} ({item.nameEn})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Item Summary */}
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#102343]">
                {selectedItem.nameVi} · <span className="font-normal text-slate-600">{selectedItem.nameEn}</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-600">{selectedItem.summaryVi}</p>
            </div>
            <div className="text-xs text-slate-500 shrink-0">
              CEFR {selectedItem.cefrRange}
              {selectedItem.isSupplemental ? ' · Kiến thức bổ trợ ngoài đề 40 câu' : ''}
            </div>
          </div>

          {loadingMode !== null && statusNote && (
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
                onClick={handleLoadSampleLesson}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Dùng bài giảng mẫu
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={handleGenerateLesson}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              {loadingMode === 'lesson' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{loadingMode === 'lesson' ? 'Đang biên soạn bài giảng...' : 'TẠO BÀI GIẢNG'}</span>
            </button>

            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={handleGenerateQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B3868] hover:bg-[#102343] disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              {loadingMode === 'quiz' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{loadingMode === 'quiz' ? 'Đang tạo 20 câu...' : 'TẠO BÀI TẬP (20 CÂU)'}</span>
            </button>

            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={handleLoadSampleLesson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#102343] font-medium text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Xem bài giảng mẫu 5 bước</span>
            </button>

            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={handleLoadSampleQuiz}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#102343] font-medium text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
            >
              <span>Làm thử 20 câu mẫu</span>
            </button>
          </div>
        </section>

        {/* 5-Step Pedagogical Lesson Display */}
        {lesson && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Bài giảng tương tác 5 bước · CEFR {lesson.cefrEstimate}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102343] mt-1">
                  {lesson.titleVi} ({lesson.titleEn})
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={downloadingLessonPdf}
                  onClick={handleDownloadLessonPdf}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#102343] bg-white hover:bg-slate-50 disabled:opacity-60 text-[#102343] text-sm font-semibold px-4 py-2.5 cursor-pointer min-h-[44px]"
                >
                  {downloadingLessonPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{downloadingLessonPdf ? 'Đang xuất PDF...' : 'Tải bài giảng (PDF)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLoadSampleQuiz}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 cursor-pointer min-h-[44px]"
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Thực hành ngay (20 câu)</span>
                </button>
              </div>
            </div>

            {/* 5-Step Navigation Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="5 bước bài giảng">
              {[
                { step: 1, label: 'Bước 1. Dẫn nhập' },
                { step: 2, label: 'Bước 2. Khám phá' },
                { step: 3, label: 'Bước 3. Kiến thức' },
                { step: 4, label: 'Bước 4. Tổng hợp' },
                { step: 5, label: 'Bước 5. Mẹo thi' },
              ].map((t) => (
                <button
                  key={t.step}
                  type="button"
                  role="tab"
                  aria-selected={activeStep === t.step}
                  onClick={() => setActiveStep(t.step)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] ${
                    activeStep === t.step
                      ? 'bg-[#102343] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Step 1: Lead-in */}
            {activeStep === 1 && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102343]">
                  Bước 1: Dẫn nhập tình huống (Lead-in)
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {lesson.step1LeadIn.situationVi}
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Ví dụ tình huống</p>
                  <p className="text-base font-medium text-[#102343]">
                    {lesson.step1LeadIn.exampleEn}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#102343] mb-2">Câu hỏi gợi mở:</p>
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                    {lesson.step1LeadIn.guidingQuestionsVi.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Step 2: Discovery */}
            {activeStep === 2 && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102343]">
                  Bước 2: Khám phá quy tắc (Discovery)
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {lesson.step2Discovery.exampleAnalysisVi}
                </p>
                <p className="text-sm text-slate-600">{lesson.step2Discovery.structureComparisonVi}</p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                  <p className="text-sm font-semibold text-[#102343]">
                    Câu hỏi khám phá tương tác: {lesson.step2Discovery.interactiveQuestion.promptVi}
                  </p>
                  <p className="font-mono text-sm text-slate-800 bg-white rounded-lg p-3 border border-slate-200">
                    {lesson.step2Discovery.interactiveQuestion.exampleEn}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {lesson.step2Discovery.interactiveQuestion.options.map((opt, idx) => {
                      const picked = discoveryChoice === idx;
                      const isRight = idx === lesson.step2Discovery.interactiveQuestion.correctIndex;
                      let cls = 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100';
                      if (discoveryChoice !== null) {
                        if (isRight) cls = 'border-[#16A34A] bg-green-50 text-[#16A34A] font-semibold';
                        else if (picked) cls = 'border-[#DC2626] bg-red-50 text-[#DC2626]';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setDiscoveryChoice(idx)}
                          className={`text-left rounded-xl border px-4 py-2.5 text-sm flex items-center justify-between gap-2 cursor-pointer min-h-[44px] ${cls}`}
                        >
                          <span>
                            {['A', 'B', 'C', 'D'][idx]}. {opt}
                          </span>
                          {discoveryChoice !== null && isRight && (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          )}
                          {discoveryChoice !== null && picked && !isRight && (
                            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {discoveryChoice !== null && (
                    <p className="text-sm text-[#102343] font-medium pt-1">
                      {lesson.step2Discovery.interactiveQuestion.feedbackVi}
                    </p>
                  )}
                </div>

                <p className="text-sm font-semibold text-[#102343]">
                  Kết luận quy tắc: {lesson.step2Discovery.ruleConclusionVi}
                </p>
              </div>
            )}

            {/* Step 3: Knowledge Construction */}
            {activeStep === 3 && (
              <div className="space-y-5">
                <h3 className="font-display text-lg font-bold text-[#102343]">
                  Bước 3: Xây dựng kiến thức hệ thống
                </h3>
                <div className="space-y-2 text-sm sm:text-base text-slate-700">
                  <p>
                    <strong className="text-[#102343]">Khái niệm:</strong>{' '}
                    {lesson.step3KnowledgeConstruction.conceptVi}
                  </p>
                  <p>
                    <strong className="text-[#102343]">Chức năng & mục đích:</strong>{' '}
                    {lesson.step3KnowledgeConstruction.functionVi}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lesson.step3KnowledgeConstruction.formulasOrPatterns.map((f, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                      <p className="text-sm font-bold text-[#102343]">{f.title}</p>
                      <p className="font-mono text-xs sm:text-sm text-slate-900 bg-white rounded-lg p-2.5 border border-slate-200">
                        {f.pattern}
                      </p>
                      <p className="text-xs text-slate-600">{f.noteVi}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <h4 className="text-sm font-bold text-[#102343] mb-2">Cách sử dụng trọng tâm</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      {lesson.step3KnowledgeConstruction.usagesVi.map((u, idx) => (
                        <li key={idx}>{u}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#102343] mb-2">Dấu hiệu & Lưu ý chuyên biệt</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      {lesson.step3KnowledgeConstruction.signalWordsOrMarkers.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-[#102343]">Ví dụ song ngữ minh họa</h4>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {lesson.step3KnowledgeConstruction.examples.map((ex, idx) => (
                      <div key={idx} className="p-3.5 space-y-1">
                        <p className="text-sm font-medium text-[#102343]">{ex.en}</p>
                        <p className="text-sm text-slate-600">
                          {ex.vi}
                          {ex.highlightNote ? ` (${ex.highlightNote})` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm text-slate-700">
                  <p className="font-semibold text-[#102343]">Trường hợp đặc biệt & Mở rộng:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {lesson.step3KnowledgeConstruction.specialCasesOrExceptionsVi.map((sp, idx) => (
                      <li key={idx}>{sp}</li>
                    ))}
                  </ul>
                  <p className="pt-1 text-slate-800">
                    <strong>Ghi chú chuyên sâu:</strong>{' '}
                    {lesson.step3KnowledgeConstruction.domainSpecificNotesVi}
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Key Takeaways */}
            {activeStep === 4 && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102343]">
                  Bước 4: Tổng hợp trọng tâm (Key Takeaways)
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                  {lesson.step4KeyTakeaways.summaryBulletsVi.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[#102343]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Mục trọng tâm</th>
                        <th className="px-4 py-3 font-semibold">Quy tắc cần nhớ</th>
                        <th className="px-4 py-3 font-semibold">Ví dụ nhanh</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lesson.step4KeyTakeaways.summaryTable.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-medium text-[#102343]">{row.label}</td>
                          <td className="px-4 py-3 text-slate-700">{row.detail}</td>
                          <td className="px-4 py-3 font-mono text-xs sm:text-sm text-slate-800">
                            {row.example}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-xl bg-[#102343] text-white p-4 text-sm">
                  <strong>Mẹo ghi nhớ nhanh: </strong>
                  {lesson.step4KeyTakeaways.memoryAnchorVi}
                </div>
              </div>
            )}

            {/* Step 5: Exam Tips */}
            {activeStep === 5 && (
              <div className="space-y-5">
                <h3 className="font-display text-lg font-bold text-[#102343]">
                  Bước 5: Chiến thuật & Mẹo làm bài thi vào 10
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                    <h4 className="text-sm font-bold text-[#DC2626]">Lỗi học sinh hay mắc</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      {lesson.step5ExamTips.commonMistakesVi.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                    <h4 className="text-sm font-bold text-[#102343]">Cách nhận diện bẫy đáp án nhiễu</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      {lesson.step5ExamTips.distractorAnalysisVi.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#102343] mb-2">Quy trình giải nhanh trong phòng thi</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                    {lesson.step5ExamTips.solvingStepsVi.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-[#102343]">Đối chiếu cấu trúc dễ nhầm lẫn</h4>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {lesson.step5ExamTips.confusableStructuresVi.map((c, idx) => (
                      <div key={idx} className="p-3.5 text-sm">
                        <p className="font-semibold text-[#102343]">{c.pair}</p>
                        <p className="text-slate-600 mt-0.5">{c.distinctionVi}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
};
