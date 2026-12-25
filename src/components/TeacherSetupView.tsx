import React, { useState } from 'react';
import { AlertCircle, ArrowRight, GraduationCap } from 'lucide-react';

interface TeacherSetupViewProps {
  initialTeacherName?: string;
  initialSchoolName?: string;
  onComplete: (teacherName: string, schoolName: string) => void;
}

export const TeacherSetupView: React.FC<TeacherSetupViewProps> = ({
  initialTeacherName = '',
  initialSchoolName = '',
  onComplete,
}) => {
  const [teacherName, setTeacherName] = useState(initialTeacherName);
  const [schoolName, setSchoolName] = useState(initialSchoolName);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTeacher = teacherName.trim();
    const cleanSchool = schoolName.trim();

    if (!cleanTeacher && !cleanSchool) {
      setError('Vui lòng nhập đầy đủ Tên giáo viên và Tên trường trước khi bắt đầu.');
      return;
    }
    if (!cleanTeacher) {
      setError('Vui lòng nhập Tên giáo viên.');
      return;
    }
    if (!cleanSchool) {
      setError('Vui lòng nhập Tên trường.');
      return;
    }

    setError('');
    onComplete(cleanTeacher, cleanSchool);
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16 bg-[#F8FAFC]">
      <section className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#102343]/10 text-[#102343] flex items-center justify-center mb-4">
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102343] tracking-tight mb-2">
            LUYỆN THI VÀO LỚP 10 MÔN TIẾNG ANH
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-lg text-pretty leading-relaxed">
            Thiết lập thông tin giảng dạy để bắt đầu xây dựng bài giảng, luyện tập chuyên đề và đề thi thực hành chuẩn cấu trúc.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="setup-teacher-name" className="block text-sm font-semibold text-[#102343] mb-1.5">
              Tên giáo viên <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="setup-teacher-name"
              name="teacherName"
              type="text"
              placeholder="Ví dụ: Cô Nguyễn Thu Hà"
              value={teacherName}
              onChange={(e) => {
                setTeacherName(e.target.value);
                if (error) setError('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#102343] focus:border-[#102343]"
            />
          </div>

          <div>
            <label htmlFor="setup-school-name" className="block text-sm font-semibold text-[#102343] mb-1.5">
              Tên trường <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="setup-school-name"
              name="schoolName"
              type="text"
              placeholder="Ví dụ: Trường THCS Lê Quý Đôn"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                if (error) setError('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#102343] focus:border-[#102343]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white font-semibold text-base px-6 py-3.5 transition-colors cursor-pointer min-h-[48px]"
          >
            <span>BẮT ĐẦU</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
};
