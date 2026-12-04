export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'F';

export interface GradeScaleItem {
  letter: LetterGrade;
  min10: number;
  gpa4: number;
  description: string;
}

export type CourseInputMode = 'score10' | 'components' | 'letter';

export interface CourseComponents {
  attendance: number; // Chuyên cần / Quá trình (0 - 10)
  midterm: number; // Giữa kỳ (0 - 10)
  final: number; // Cuối kỳ (0 - 10)
  wAttendance: number; // Trọng số % (e.g. 10)
  wMidterm: number; // Trọng số % (e.g. 30)
  wFinal: number; // Trọng số % (e.g. 60)
}

export interface Course {
  id: string;
  name: string;
  credits: number;
  inputMode: CourseInputMode;
  score10: number;
  letter: LetterGrade;
  components: CourseComponents;
}

export interface StudentProfile {
  major: string;
  cohort: string;
  currentSemester: string;
  priorGpa: number;
  priorCredits: number;
}

export type RemainingMode = 'credits' | 'semesters';

export interface TargetPlannerConfig {
  targetGpa: number;
  remainingMode: RemainingMode;
  remainingCredits: number;
  remainingSemesters: number;
  creditsPerSemester: number;
  includeCurrentSemester: boolean;
}

export interface ConductItem {
  id: string;
  title: string;
  hint: string;
  maxPoints: number;
  isAcademicLink?: boolean;
}

export interface ConductGroup {
  id: string;
  indexLabel: string;
  title: string;
  maxPoints: number;
  items: ConductItem[];
}

export interface ConductPenaltyItem {
  id: string;
  title: string;
  hint: string;
  maxDeduction: number;
}

export type ActiveTab = 'gpa' | 'conduct';

export interface AuthUser {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  major: string;
  isDemo?: boolean;
}

export interface StoredAccount {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  major: string;
  passwordHash: string;
  createdAt: string;
}

export interface AppPersistedState {
  profile: StudentProfile;
  courses: Course[];
  gradeScale: GradeScaleItem[];
  scalePresetId: string;
  targetPlanner: TargetPlannerConfig;
  conductScores: Record<string, number>;
  penaltyScores: Record<string, number>;
  activeTab: ActiveTab;
}
