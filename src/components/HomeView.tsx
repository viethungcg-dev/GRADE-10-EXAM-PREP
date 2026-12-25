import React from 'react';
import { ArrowRight, BookOpen, FileCheck2, Layers } from 'lucide-react';
import { AppScreen, TeacherProfile } from '../types/app';

interface HomeViewProps {
  profile: TeacherProfile;
  onSelectModule: (target: Extract<AppScreen, 'grammar' | 'exercises' | 'exam'>) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ profile, onSelectModule }) => {
  const modules: Array<{
    id: Extract<AppScreen, 'grammar' | 'exercises' | 'exam'>;
    kicker: string;
    title: string;
    description: string;
    meta: string;
    cta: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }> = [
    {
      id: 'grammar',
      kicker: 'Học phần 01',
      title: 'CHUYÊN ĐỀ NGỮ PHÁP',
      description:
        'Hệ thống kiến thức 3 cấp độ: Ngữ âm, 24 chức năng Giao tiếp, Từ vựng và 16 Chuyên đề Ngữ pháp. Tạo bài giảng 5 bước và 20 câu luyện tập chuẩn 40-30-30.',
      meta: 'Ngữ âm · Giao tiếp · Từ vựng · 16 chuyên đề',
      cta: 'Mở Chuyên đề ngữ pháp',
      icon: BookOpen,
    },
    {
      id: 'exercises',
      kicker: 'Học phần 02',
      title: 'DẠNG BÀI TẬP',
      description:
        'Luyện chuyên sâu từng dạng trong 8 dạng bài thi vào lớp 10 bám sát chủ đề Global Success 8–9, từ Phát âm, Đọc điền thông báo đến Viết lại và Kết hợp câu.',
      meta: '8 dạng bài chuẩn · Chủ đề Global Success 8–9',
      cta: 'Mở Dạng bài tập',
      icon: Layers,
    },
    {
      id: 'exam',
      kicker: 'Học phần 03',
      title: 'ĐỀ THỰC HÀNH',
      description:
        'Tải lên đề mẫu và tài liệu tham khảo để AI biên soạn đề thi mới 40 câu trong 60 phút, tuân thủ nghiêm ngặt ma trận 16–12–12 và bộ kiểm định 5 bước.',
      meta: '40 câu · 60 phút · Ma trận 16–12–12',
      cta: 'Mở Đề thực hành',
      icon: FileCheck2,
    },
  ];

  return (
    <main className="flex-1 bg-[#F8FAFC] px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto">
        <section className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#102343] tracking-tight mb-3">
            LUYỆN THI VÀO LỚP 10 MÔN TIẾNG ANH
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mb-3">
            Giáo viên: <strong className="text-[#102343] font-semibold">{profile.teacherName}</strong>
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            Trường: <strong className="text-[#102343] font-semibold">{profile.schoolName}</strong>
          </p>
          <p className="text-sm text-slate-500">
            Chọn một trong ba học phần dưới đây để tạo bài giảng, luyện tập chuyên sâu theo dạng bài hoặc làm đề thi thử 60 phút.
          </p>
        </section>

        <section
          aria-label="Ba học phần luyện thi chính"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <article
                key={mod.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-[#102343]/40"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {mod.kicker}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#102343]/8 text-[#102343] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden={true} />
                    </div>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#102343] mb-3">
                    {mod.title}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {mod.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <p className="text-xs text-slate-500">{mod.meta}</p>
                  <button
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className="w-full inline-flex items-center justify-between rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white font-semibold text-sm px-4 py-3 transition-colors cursor-pointer min-h-[44px]"
                  >
                    <span>{mod.cta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
};
