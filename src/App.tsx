import { useEffect, useState } from 'react';
import { AppScreen, TeacherProfile, UploadedDocumentInfo } from './types/app';
import {
  clearTeacherProfile,
  loadTeacherProfile,
  saveTeacherProfile,
} from './utils/profileStorage';
import { clearSessionDocuments, fetchDocumentsList } from './utils/apiClient';
import { BrandHeader } from './components/BrandHeader';
import { TeacherSetupView } from './components/TeacherSetupView';
import { HomeView } from './components/HomeView';
import { GrammarModuleView } from './components/GrammarModuleView';
import { ExerciseModuleView } from './components/ExerciseModuleView';
import { ExamModuleView } from './components/ExamModuleView';

export default function App() {
  const [profile, setProfile] = useState<TeacherProfile | null>(() => {
    const saved = loadTeacherProfile();
    if (saved) return saved;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return saveTeacherProfile('Giáo viên Tiếng Anh THCS', 'Trường THCS Chuẩn Quốc Gia');
    }
    return null;
  });

  const [screen, setScreen] = useState<AppScreen>(() => (profile ? 'home' : 'setup'));
  const [history, setHistory] = useState<AppScreen[]>([]);
  const [documents, setDocuments] = useState<UploadedDocumentInfo[]>([]);

  useEffect(() => {
    fetchDocumentsList()
      .then((docs) => setDocuments(docs))
      .catch(() => {
        // Ignore initial fetch errors if server just booted
      });
  }, []);

  const navigateTo = (next: AppScreen) => {
    if (next === screen) return;
    setHistory((prev) => [...prev, screen]);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (!profile) {
      setScreen('setup');
      return;
    }
    setHistory([]);
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setScreen(prev);
      return;
    }
    setScreen(profile ? 'home' : 'setup');
  };

  const handleCompleteSetup = (teacherName: string, schoolName: string) => {
    const saved = saveTeacherProfile(teacherName, schoolName);
    setProfile(saved);
    setHistory([]);
    setScreen('home');
  };

  const handleEditProfile = (teacherName: string, schoolName: string) => {
    const saved = saveTeacherProfile(teacherName, schoolName);
    setProfile(saved);
  };

  const handleClearSession = async () => {
    await clearSessionDocuments().catch(() => undefined);
    setDocuments([]);
    clearTeacherProfile();
    setProfile(null);
    setHistory([]);
    setScreen('setup');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <BrandHeader
        screen={screen}
        profile={profile}
        onGoHome={handleGoHome}
        onGoBack={handleGoBack}
        onEditProfile={handleEditProfile}
        onClearSession={handleClearSession}
      />

      {screen === 'setup' && (
        <TeacherSetupView
          initialTeacherName={profile?.teacherName}
          initialSchoolName={profile?.schoolName}
          onComplete={handleCompleteSetup}
        />
      )}

      {screen === 'home' && profile && (
        <HomeView
          profile={profile}
          onSelectModule={(mod) => navigateTo(mod)}
        />
      )}

      {screen === 'grammar' && <GrammarModuleView profile={profile} />}

      {screen === 'exercises' && (
        <ExerciseModuleView
          profile={profile}
          documents={documents}
          onDocumentsChange={setDocuments}
        />
      )}

      {screen === 'exam' && (
        <ExamModuleView
          profile={profile}
          documents={documents}
          onDocumentsChange={setDocuments}
        />
      )}
    </div>
  );
}
