import React, { useState } from 'react';
import { ArrowLeft, Home, PencilLine, Trash2 } from 'lucide-react';
import { AppScreen, TeacherProfile } from '../types/app';

interface BrandHeaderProps {
  screen: AppScreen;
  profile: TeacherProfile | null;
  onGoHome: () => void;
  onGoBack: () => void;
  onEditProfile: (teacherName: string, schoolName: string) => void;
  onClearSession: () => Promise<void>;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  screen,
  profile,
  onGoHome,
  onGoBack,
  onEditProfile,
  onClearSession,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftTeacher, setDraftTeacher] = useState(profile?.teacherName ?? '');
  const [draftSchool, setDraftSchool] = useState(profile?.schoolName ?? '');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const openEdit = () => {
    setDraftTeacher(profile?.teacherName ?? '');
    setDraftSchool(profile?.schoolName ?? '');
    setEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTeacher.trim() || !draftSchool.trim()) return;
    onEditProfile(draftTeacher.trim(), draftSchool.trim());
    setEditing(false);
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await onClearSession();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <header className="w-full bg-[#102343] text-white border-b border-[#1B3868]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col items-center gap-2">
        {/* Fixed Brand Line Centered on ALL screens */}
        <div className="w-full text-center">
          <p className="font-display text-sm sm:text-base font-bold tracking-[0.22em] text-white uppercase whitespace-nowrap">
            A GIFT FROM LEADERS
          </p>
        </div>

        {/* Layer 2 & 3 Context + Navigation */}
        {screen !== 'setup' && profile && (
          <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-white/15 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-slate-200">
              <span>
                Giáo viên: <strong className="text-white font-semibold">{profile.teacherName}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span>
                Trường: <strong className="text-white font-semibold">{profile.schoolName}</strong>
              </span>
              <button
                type="button"
                onClick={openEdit}
                className="inline-flex items-center gap-1 ml-1 px-2 py-1 rounded text-xs text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Chỉnh sửa thông tin giáo viên và trường"
              >
                <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sửa thông tin</span>
              </button>
            </div>

            <nav className="flex items-center justify-center sm:justify-end gap-2 shrink-0" aria-label="Điều hướng chính">
              {screen !== 'home' && (
                <>
                  <button
                    type="button"
                    onClick={onGoBack}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Quay lại</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#102343] hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                  >
                    <Home className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Trang chủ</span>
                  </button>
                </>
              )}

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/25 hover:bg-white/10 text-slate-200 hover:text-white text-xs transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                  aria-label="Xóa dữ liệu phiên làm việc"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xóa dữ liệu phiên</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                  <span className="text-xs text-slate-100 whitespace-nowrap">Xác nhận xóa?</span>
                  <button
                    type="button"
                    disabled={clearing}
                    onClick={handleClear}
                    className="px-2 py-1 rounded bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 cursor-pointer whitespace-nowrap"
                  >
                    {clearing ? 'Đang xóa...' : 'Xóa'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 rounded bg-white/15 text-white text-xs hover:bg-white/25 cursor-pointer whitespace-nowrap"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* Inline Profile Editor Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-heading"
        >
          <div className="w-full max-w-md bg-white text-slate-900 rounded-xl border border-slate-200 shadow-xl p-6">
            <h2 id="edit-profile-heading" className="text-lg font-bold text-[#102343] mb-4">
              Cập nhật thông tin giáo viên
            </h2>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label htmlFor="modal-teacher-name" className="block text-sm font-medium text-slate-700 mb-1">
                  Tên giáo viên
                </label>
                <input
                  id="modal-teacher-name"
                  type="text"
                  required
                  value={draftTeacher}
                  onChange={(e) => setDraftTeacher(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
                />
              </div>
              <div>
                <label htmlFor="modal-school-name" className="block text-sm font-medium text-slate-700 mb-1">
                  Tên trường
                </label>
                <input
                  id="modal-school-name"
                  type="text"
                  required
                  value={draftSchool}
                  onChange={(e) => setDraftSchool(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#102343]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#102343] text-white text-sm font-semibold hover:bg-[#1B3868] cursor-pointer"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
