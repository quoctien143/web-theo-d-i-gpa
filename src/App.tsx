import { useEffect, useMemo, useState } from 'react';
import { ConductCalculator } from './components/ConductCalculator';
import { GpaCalculator } from './components/GpaCalculator';
import { LoginPage } from './components/LoginPage';
import { QuickSetupBar } from './components/QuickSetupBar';
import { SummaryStrip } from './components/SummaryStrip';
import { TopBar } from './components/TopBar';
import {
  CONDUCT_GROUPS,
  CONDUCT_PENALTIES,
  DEFAULT_PROFILE,
  DEFAULT_TARGET_PLANNER,
  EMPTY_CONDUCT_SCORES,
  GRADE_SCALE_PRESETS,
  SAMPLE_CONDUCT_SCORES,
  SAMPLE_COURSES,
  SAMPLE_PENALTY_SCORES,
} from './data/presets';
import {
  ActiveTab,
  AppPersistedState,
  AuthUser,
  Course,
  GradeScaleItem,
  StudentProfile,
  TargetPlannerConfig,
} from './types';
import { clearSession, ensureDemoAccountSeeded, getCurrentSession } from './utils/auth';
import {
  calculateConductSummary,
  calculateGpaSummary,
  calculateTargetPlan,
} from './utils/calculations';

const STORAGE_PREFIX = 'hued_student_gpa_conduct_v1';

function getStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}_${userId}`;
}

function createInitialStateForUser(user: AuthUser): AppPersistedState {
  const defaultState: AppPersistedState = {
    profile: {
      ...DEFAULT_PROFILE,
      major: user.major || DEFAULT_PROFILE.major,
    },
    courses: SAMPLE_COURSES.map((c) => ({ ...c, components: { ...c.components } })),
    gradeScale: GRADE_SCALE_PRESETS[0].scale.map((s) => ({ ...s })),
    scalePresetId: GRADE_SCALE_PRESETS[0].id,
    targetPlanner: { ...DEFAULT_TARGET_PLANNER },
    conductScores: { ...SAMPLE_CONDUCT_SCORES },
    penaltyScores: { ...SAMPLE_PENALTY_SCORES },
    activeTab: 'gpa',
  };

  try {
    const raw = window.localStorage.getItem(getStorageKey(user.id));
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AppPersistedState>;
    return {
      profile: parsed.profile ? { ...defaultState.profile, ...parsed.profile } : defaultState.profile,
      courses: Array.isArray(parsed.courses) ? parsed.courses : defaultState.courses,
      gradeScale:
        Array.isArray(parsed.gradeScale) && parsed.gradeScale.length > 0
          ? parsed.gradeScale
          : defaultState.gradeScale,
      scalePresetId: parsed.scalePresetId || defaultState.scalePresetId,
      targetPlanner: parsed.targetPlanner
        ? { ...DEFAULT_TARGET_PLANNER, ...parsed.targetPlanner }
        : defaultState.targetPlanner,
      conductScores: parsed.conductScores
        ? { ...EMPTY_CONDUCT_SCORES, ...parsed.conductScores }
        : defaultState.conductScores,
      penaltyScores: parsed.penaltyScores
        ? { ...SAMPLE_PENALTY_SCORES, ...parsed.penaltyScores }
        : defaultState.penaltyScores,
      activeTab: parsed.activeTab === 'conduct' ? 'conduct' : 'gpa',
    };
  } catch {
    return defaultState;
  }
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentSession());
  const [state, setState] = useState<AppPersistedState | null>(() => {
    const session = getCurrentSession();
    return session ? createInitialStateForUser(session) : null;
  });
  const [showScaleEditor, setShowScaleEditor] = useState(false);

  useEffect(() => {
    void ensureDemoAccountSeeded();
  }, []);

  useEffect(() => {
    if (!user || !state) return;
    try {
      window.localStorage.setItem(getStorageKey(user.id), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [user, state]);

  const handleLoginSuccess = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setState(createInitialStateForUser(loggedInUser));
    setShowScaleEditor(false);
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setState(null);
    setShowScaleEditor(false);
  };

  const gpaSummary = useMemo(() => {
    if (!state) return null;
    return calculateGpaSummary(state.courses, state.gradeScale, state.profile);
  }, [state]);

  const targetPlan = useMemo(() => {
    if (!state || !gpaSummary) return null;
    return calculateTargetPlan(gpaSummary, state.profile, state.targetPlanner, state.gradeScale);
  }, [state, gpaSummary]);

  const conductSummary = useMemo(() => {
    if (!state) return null;
    return calculateConductSummary(
      CONDUCT_GROUPS,
      CONDUCT_PENALTIES,
      state.conductScores,
      state.penaltyScores
    );
  }, [state]);

  if (!user || !state || !gpaSummary || !targetPlan || !conductSummary) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const setActiveTab = (activeTab: ActiveTab) => {
    setState((prev) => (prev ? { ...prev, activeTab } : prev));
  };

  const setProfile = (profile: StudentProfile) => {
    setState((prev) => (prev ? { ...prev, profile } : prev));
  };

  const setCourses = (courses: Course[]) => {
    setState((prev) => (prev ? { ...prev, courses } : prev));
  };

  const handleSelectScalePreset = (presetId: string) => {
    const found = GRADE_SCALE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setState((prev) =>
      prev
        ? {
            ...prev,
            scalePresetId: presetId,
            gradeScale: found.scale.map((s) => ({ ...s })),
          }
        : prev
    );
  };

  const handleUpdateScale = (gradeScale: GradeScaleItem[]) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            scalePresetId: 'custom',
            gradeScale,
          }
        : prev
    );
  };

  const setTargetPlanner = (targetPlanner: TargetPlannerConfig) => {
    setState((prev) => (prev ? { ...prev, targetPlanner } : prev));
  };

  const handleLoadSampleCourses = () => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            courses: SAMPLE_COURSES.map((c) => ({ ...c, components: { ...c.components } })),
          }
        : prev
    );
  };

  const handleClearAllCourses = () => {
    setState((prev) => (prev ? { ...prev, courses: [] } : prev));
  };

  const handleChangeConductScore = (itemId: string, value: number) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            conductScores: { ...prev.conductScores, [itemId]: value },
          }
        : prev
    );
  };

  const handleChangePenaltyScore = (penaltyId: string, value: number) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            penaltyScores: { ...prev.penaltyScores, [penaltyId]: value },
          }
        : prev
    );
  };

  const handleResetConduct = () => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            conductScores: { ...EMPTY_CONDUCT_SCORES },
            penaltyScores: { ...SAMPLE_PENALTY_SCORES },
          }
        : prev
    );
  };

  const handleLoadSampleConduct = () => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            conductScores: { ...SAMPLE_CONDUCT_SCORES },
            penaltyScores: { ...SAMPLE_PENALTY_SCORES },
          }
        : prev
    );
  };

  const handleLoadAllSample = () => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            profile: { ...DEFAULT_PROFILE, major: user.major || DEFAULT_PROFILE.major },
            courses: SAMPLE_COURSES.map((c) => ({ ...c, components: { ...c.components } })),
            targetPlanner: { ...DEFAULT_TARGET_PLANNER },
            conductScores: { ...SAMPLE_CONDUCT_SCORES },
            penaltyScores: { ...SAMPLE_PENALTY_SCORES },
          }
        : prev
    );
  };

  return (
    <div id="top" className="min-h-screen flex flex-col text-slate-900">
      <TopBar
        activeTab={state.activeTab}
        onSelectTab={setActiveTab}
        onOpenScaleEditor={() => setShowScaleEditor((v) => !v)}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Tính GPA Tín chỉ &amp; Điểm rèn luyện
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Công cụ hỗ trợ lập kế hoạch học tập, dự báo học lực tích lũy và tự đánh giá rèn luyện dành cho sinh viên Trường Đại học Sư phạm, Đại học Huế.
          </p>
        </div>

        <QuickSetupBar
          user={user}
          profile={state.profile}
          onChange={setProfile}
          onLoadAllSample={handleLoadAllSample}
        />

        <SummaryStrip
          activeTab={state.activeTab}
          onSelectTab={setActiveTab}
          profile={state.profile}
          gpaSummary={gpaSummary}
          targetPlan={targetPlan}
          conductSummary={conductSummary}
        />

        {state.activeTab === 'gpa' ? (
          <GpaCalculator
            courses={state.courses}
            onChangeCourses={setCourses}
            gradeScale={state.gradeScale}
            scalePresetId={state.scalePresetId}
            onSelectScalePreset={handleSelectScalePreset}
            onUpdateScale={handleUpdateScale}
            showScaleEditor={showScaleEditor}
            onToggleScaleEditor={() => setShowScaleEditor((v) => !v)}
            onLoadSampleCourses={handleLoadSampleCourses}
            onClearAllCourses={handleClearAllCourses}
            gpaSummary={gpaSummary}
            targetPlanner={state.targetPlanner}
            targetPlan={targetPlan}
            onChangeTargetPlanner={setTargetPlanner}
          />
        ) : (
          <ConductCalculator
            conductScores={state.conductScores}
            penaltyScores={state.penaltyScores}
            onChangeConductScore={handleChangeConductScore}
            onChangePenaltyScore={handleChangePenaltyScore}
            onResetConduct={handleResetConduct}
            onLoadSampleConduct={handleLoadSampleConduct}
            conductSummary={conductSummary}
            semesterGpa4={gpaSummary.semesterGpa4}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>
            Công cụ hỗ trợ tính toán tham khảo dành cho sinh viên Trường Đại học Sư phạm, Đại học Huế. Dữ liệu mặc định mang tính minh họa.
          </p>
          <p className="text-slate-600">
            Kết quả chính thức căn cứ theo quy chế đào tạo và công tác sinh viên hiện hành của Nhà trường.
          </p>
        </div>
      </footer>
    </div>
  );
}
