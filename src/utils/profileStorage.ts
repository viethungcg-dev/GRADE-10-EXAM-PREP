import { TeacherProfile } from '../types/app';

const PROFILE_KEY = 'gfl_grade10_teacher_profile_v1';

export function loadTeacherProfile(): TeacherProfile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TeacherProfile>;
    if (
      typeof parsed.teacherName === 'string' &&
      parsed.teacherName.trim().length > 0 &&
      typeof parsed.schoolName === 'string' &&
      parsed.schoolName.trim().length > 0
    ) {
      return {
        teacherName: parsed.teacherName.trim(),
        schoolName: parsed.schoolName.trim(),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveTeacherProfile(teacherName: string, schoolName: string): TeacherProfile {
  const profile: TeacherProfile = {
    teacherName: teacherName.trim(),
    schoolName: schoolName.trim(),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  return profile;
}

export function clearTeacherProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Ignore
  }
}
