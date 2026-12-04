import { COHORT_OPTIONS, HUE_ED_MAJORS, SEMESTER_OPTIONS } from '../data/presets';
import { AuthUser, StudentProfile } from '../types';

interface QuickSetupBarProps {
  user: AuthUser;
  profile: StudentProfile;
  onChange: (updated: StudentProfile) => void;
  onLoadAllSample: () => void;
}

export function QuickSetupBar({
  user,
  profile,
  onChange,
  onLoadAllSample,
}: QuickSetupBarProps) {
  const updateField = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  return (
    <section
      aria-label="Thiết lập nhanh hồ sơ học tập"
      className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs"
    >
      <div className="px-4 sm:px-5 py-3 bg-gradient-to-r from-sky-50/90 via-indigo-50/50 to-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
          <h2 className="font-display font-semibold text-slate-900">
            Thiết lập nhanh hồ sơ học tập
          </h2>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-slate-600">
            Sinh viên: <strong className="text-blue-800">{user.fullName}</strong> (
            <span className="font-mono text-slate-700">{user.studentId}</span>)
          </span>
        </div>

        <button
          type="button"
          onClick={onLoadAllSample}
          className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          Khôi phục toàn bộ dữ liệu mẫu
        </button>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">Khoa / Ngành đào tạo</span>
          <select
            value={profile.major}
            onChange={(e) => updateField('major', e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
          >
            {HUE_ED_MAJORS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">Khóa học</span>
          <select
            value={profile.cohort}
            onChange={(e) => updateField('cohort', e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
          >
            {COHORT_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">Học kỳ hiện tại</span>
          <select
            value={profile.currentSemester}
            onChange={(e) => updateField('currentSemester', e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
          >
            {SEMESTER_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">
            GPA tích lũy hiện tại (Hệ 4)
          </span>
          <input
            type="number"
            min={0}
            max={4}
            step={0.01}
            value={Number.isNaN(profile.priorGpa) ? '' : profile.priorGpa}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              updateField('priorGpa', Number.isNaN(val) ? 0 : Math.min(4, Math.max(0, val)));
            }}
            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            placeholder="VD: 3.12"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">
            Tổng tín chỉ đã tích lũy
          </span>
          <input
            type="number"
            min={0}
            max={300}
            step={1}
            value={Number.isNaN(profile.priorCredits) ? '' : profile.priorCredits}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              updateField('priorCredits', Number.isNaN(val) ? 0 : Math.max(0, val));
            }}
            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            placeholder="VD: 68"
          />
        </label>
      </div>
    </section>
  );
}
