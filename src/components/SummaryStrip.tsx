import { AlertTriangle, CheckCircle2, Compass, GraduationCap, ShieldCheck } from 'lucide-react';
import { ActiveTab, StudentProfile } from '../types';
import { ConductSummary, GpaSummary, SemanticTone, TargetPlanResult } from '../utils/calculations';

interface SummaryStripProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  profile: StudentProfile;
  gpaSummary: GpaSummary;
  targetPlan: TargetPlanResult;
  conductSummary: ConductSummary;
}

function getToneClasses(tone: SemanticTone): string {
  switch (tone) {
    case 'success':
      return 'text-emerald-700';
    case 'info':
      return 'text-blue-700';
    case 'warning':
      return 'text-amber-700';
    case 'danger':
      return 'text-rose-700';
  }
}

export function SummaryStrip({
  activeTab,
  onSelectTab,
  profile,
  gpaSummary,
  targetPlan,
  conductSummary,
}: SummaryStripProps) {
  const hasAcademicAlert = gpaSummary.warnings.length > 0;

  return (
    <section
      aria-label="Tóm tắt kết quả học tập và rèn luyện"
      className="bg-white border border-slate-200/90 rounded-xl md:sticky md:top-3 z-20 shadow-xs overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Chọn công cụ tính toán"
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gpa'}
            onClick={() => onSelectTab('gpa')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTab === 'gpa'
                ? 'bg-blue-700 text-white shadow-xs font-semibold'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
            }`}
          >
            1. Tính GPA Tín chỉ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'conduct'}
            onClick={() => onSelectTab('conduct')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTab === 'conduct'
                ? 'bg-teal-700 text-white shadow-xs font-semibold'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
            }`}
          >
            2. Tính Điểm rèn luyện
          </button>
        </div>

        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-blue-900">{profile.major}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{profile.cohort}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{profile.currentSemester}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
        {/* Metric 1: Semester GPA */}
        <button
          type="button"
          onClick={() => onSelectTab('gpa')}
          className="p-3.5 sm:px-5 sm:py-4 text-left hover:bg-blue-50/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1.5">
            <span className="font-medium">GPA học kỳ này</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700 shrink-0">
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl sm:text-2xl font-bold text-blue-800 tabular-nums">
              {gpaSummary.semesterGpa4.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              / 4.00 ({gpaSummary.semesterAvg10.toFixed(2)} hệ 10)
            </span>
          </div>
          <div className="mt-1 text-xs flex items-center gap-1.5">
            <span className={`font-semibold ${getToneClasses(gpaSummary.semesterClassification.tone)}`}>
              {gpaSummary.semesterClassification.label}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 tabular-nums">
              {gpaSummary.semesterPassedCredits}/{gpaSummary.semesterRegisteredCredits} TC đạt
            </span>
          </div>
        </button>

        {/* Metric 2: New Cumulative GPA */}
        <button
          type="button"
          onClick={() => onSelectTab('gpa')}
          className="p-3.5 sm:px-5 sm:py-4 text-left hover:bg-emerald-50/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1.5">
            <span className="font-medium">GPA tích lũy dự kiến</span>
            {hasAcademicAlert ? (
              <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            ) : (
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-800 tabular-nums">
              {gpaSummary.newCumulativeGpa4.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              / 4.00
            </span>
          </div>
          <div className="mt-1 text-xs flex items-center gap-1.5">
            <span className={`font-semibold ${getToneClasses(gpaSummary.cumulativeClassification.tone)}`}>
              {gpaSummary.cumulativeClassification.label}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 tabular-nums">
              {gpaSummary.newCumulativePassedCredits} TC tích lũy
            </span>
          </div>
        </button>

        {/* Metric 3: Target GPA Required */}
        <button
          type="button"
          onClick={() => onSelectTab('gpa')}
          className="p-3.5 sm:px-5 sm:py-4 text-left hover:bg-indigo-50/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1.5">
            <span className="font-medium">Mục tiêu {targetPlan.targetGpa.toFixed(2)}</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 shrink-0">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            {targetPlan.feasibility === 'achieved' ? (
              <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-700 tabular-nums">
                Đã đạt
              </span>
            ) : targetPlan.feasibility === 'no_credits' ? (
              <span className="font-mono text-xl sm:text-2xl font-bold text-slate-500 tabular-nums">
                —
              </span>
            ) : (
              <>
                <span
                  className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${
                    targetPlan.feasibility === 'impossible' ? 'text-rose-700' : 'text-indigo-800'
                  }`}
                >
                  {targetPlan.requiredGpa4.toFixed(2)}
                </span>
                <span className="text-xs text-slate-500">cần đạt/kỳ</span>
              </>
            )}
          </div>
          <div className="mt-1 text-xs text-slate-500 truncate">
            {targetPlan.feasibility === 'impossible' ? (
              <span className="text-rose-700 font-semibold">Vượt 4.00 · Cần cải thiện môn</span>
            ) : targetPlan.feasibility === 'feasible' ? (
              <span>
                Mức chữ ~ <strong className="text-indigo-900">{targetPlan.equivalentLetter}</strong> ·{' '}
                <span className="tabular-nums">{targetPlan.remainingCredits} TC còn lại</span>
              </span>
            ) : targetPlan.feasibility === 'achieved' ? (
              <span className="text-emerald-700 font-semibold">Vượt ngưỡng mục tiêu đề ra</span>
            ) : (
              <span>Nhập số tín chỉ còn lại</span>
            )}
          </div>
        </button>

        {/* Metric 4: Conduct Score */}
        <button
          type="button"
          onClick={() => onSelectTab('conduct')}
          className="p-3.5 sm:px-5 sm:py-4 text-left hover:bg-teal-50/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1.5">
            <span className="font-medium">Điểm rèn luyện</span>
            <span className="p-1.5 rounded-lg bg-teal-50 text-teal-700 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl sm:text-2xl font-bold text-teal-800 tabular-nums">
              {conductSummary.finalScore}
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">/ 100 điểm</span>
          </div>
          <div className="mt-1 text-xs flex items-center gap-1.5">
            <span className={`font-semibold ${getToneClasses(conductSummary.classification.tone)}`}>
              Xếp loại {conductSummary.classification.label}
            </span>
            {conductSummary.totalDeductions > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-rose-700 tabular-nums">-{conductSummary.totalDeductions}đ trừ</span>
              </>
            )}
          </div>
        </button>
      </div>
    </section>
  );
}
