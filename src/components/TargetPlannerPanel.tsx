import { AlertCircle, CheckCircle2, Compass, Info } from 'lucide-react';
import { TargetPlannerConfig } from '../types';
import { clamp, TargetPlanResult } from '../utils/calculations';

interface TargetPlannerPanelProps {
  config: TargetPlannerConfig;
  result: TargetPlanResult;
  onChange: (updated: TargetPlannerConfig) => void;
}

const TARGET_PRESETS = [
  { label: '2.50 · Khá', value: 2.5 },
  { label: '3.20 · Giỏi', value: 3.2 },
  { label: '3.60 · Xuất sắc', value: 3.6 },
];

export function TargetPlannerPanel({ config, result, onChange }: TargetPlannerPanelProps) {
  const update = <K extends keyof TargetPlannerConfig>(key: K, val: TargetPlannerConfig[K]) => {
    onChange({ ...config, [key]: val });
  };

  const progressRatio = Math.min(
    100,
    Math.max(0, result.targetGpa > 0 ? (result.currentBaseGpa4 / result.targetGpa) * 100 : 100)
  );

  return (
    <section
      aria-label="Bộ tính GPA tích lũy mục tiêu"
      className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs flex flex-col"
    >
      <div className="p-4 sm:p-5 bg-gradient-to-r from-indigo-50/80 via-sky-50/50 to-white border-b border-slate-200/80 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Lộ trình GPA tích lũy mục tiêu
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Ước tính GPA trung bình cần đạt ở các học kỳ còn lại để chạm mục tiêu tốt nghiệp.
          </p>
        </div>
        <span className="p-2 rounded-lg bg-indigo-100/80 text-indigo-700 shrink-0">
          <Compass className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="target-gpa-input" className="text-xs font-medium text-slate-700">
              GPA tích lũy mục tiêu (Hệ 4.0)
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {TARGET_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => update('targetGpa', preset.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    Math.abs(config.targetGpa - preset.value) < 0.01
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <input
            id="target-gpa-input"
            type="number"
            min={0}
            max={4}
            step={0.05}
            value={Number.isNaN(config.targetGpa) ? '' : config.targetGpa}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              update('targetGpa', Number.isNaN(v) ? 0 : clamp(v, 0, 4));
            }}
            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Quỹ tín chỉ còn lại dự kiến</span>
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => update('remainingMode', 'semesters')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  config.remainingMode === 'semesters'
                    ? 'bg-white text-indigo-800 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Theo số học kỳ
              </button>
              <button
                type="button"
                onClick={() => update('remainingMode', 'credits')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  config.remainingMode === 'credits'
                    ? 'bg-white text-indigo-800 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Nhập tổng tín chỉ
              </button>
            </div>
          </div>

          {config.remainingMode === 'semesters' ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs text-slate-500 mb-1">Số học kỳ còn lại</span>
                <input
                  type="number"
                  min={0}
                  max={12}
                  step={1}
                  value={Number.isNaN(config.remainingSemesters) ? '' : config.remainingSemesters}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    update('remainingSemesters', Number.isNaN(v) ? 0 : Math.max(0, v));
                  }}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                />
              </label>
              <label className="block">
                <span className="block text-xs text-slate-500 mb-1">Tín chỉ trung bình / kỳ</span>
                <input
                  type="number"
                  min={0}
                  max={35}
                  step={1}
                  value={Number.isNaN(config.creditsPerSemester) ? '' : config.creditsPerSemester}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    update('creditsPerSemester', Number.isNaN(v) ? 0 : Math.max(0, v));
                  }}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                />
              </label>
            </div>
          ) : (
            <label className="block">
              <span className="block text-xs text-slate-500 mb-1">Tổng số tín chỉ còn lại</span>
              <input
                type="number"
                min={0}
                max={200}
                step={1}
                value={Number.isNaN(config.remainingCredits) ? '' : config.remainingCredits}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  update('remainingCredits', Number.isNaN(v) ? 0 : Math.max(0, v));
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
              />
            </label>
          )}

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={config.includeCurrentSemester}
              onChange={(e) => update('includeCurrentSemester', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
            />
            <span>Tính gộp học kỳ hiện tại đang nhập ở bảng bên</span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3.5">
          <div className="grid grid-cols-3 gap-2 text-xs bg-indigo-50/50 rounded-lg p-3 border border-indigo-100/80">
            <div>
              <div className="text-slate-500">Đã có</div>
              <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                {result.baseCredits} TC · {result.currentBaseGpa4.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Còn lại</div>
              <div className="font-mono font-semibold text-indigo-800 tabular-nums mt-0.5">
                {result.remainingCredits} TC
              </div>
            </div>
            <div>
              <div className="text-slate-500">Tổng tốt nghiệp</div>
              <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                {result.totalProjectedCredits} TC
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
              <span>Tiến độ so với mục tiêu {result.targetGpa.toFixed(2)}</span>
              <span className="font-mono tabular-nums font-semibold text-indigo-800">
                {result.currentBaseGpa4.toFixed(2)} / {result.targetGpa.toFixed(2)}
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  result.feasibility === 'achieved'
                    ? 'bg-emerald-600'
                    : result.feasibility === 'impossible'
                      ? 'bg-rose-600'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600'
                }`}
                style={{ width: `${progressRatio}%` }}
              />
            </div>
          </div>

          {result.feasibility === 'achieved' && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Đã đạt ngưỡng mục tiêu ({result.targetGpa.toFixed(2)})</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                GPA hiện tại (<span className="font-mono font-semibold">{result.currentBaseGpa4.toFixed(2)}</span>) đã vượt hoặc chạm mức mục tiêu. Chỉ cần duy trì đạt các học phần còn lại để bảo toàn hạng tốt nghiệp.
              </p>
            </div>
          )}

          {result.feasibility === 'feasible' && (
            <div className="p-3.5 rounded-lg bg-gradient-to-br from-blue-50/90 to-indigo-50/80 border border-blue-200 text-slate-900 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-blue-950">
                  GPA trung bình cần đạt ở {result.remainingCredits} TC còn lại
                </span>
                <span className="font-mono text-2xl font-bold text-blue-800 tabular-nums">
                  {result.requiredGpa4.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700">
                <span>
                  Tương đương mức điểm chữ trung bình:{' '}
                  <strong className="font-mono text-indigo-900">{result.equivalentLetter}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{result.difficultyLabel}</span>
              </div>
              <div className="text-xs text-slate-600">
                Mức GPA tối đa có thể chạm tới nếu đạt 4.00 ở phần còn lại:{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {result.maxPossibleGpa4.toFixed(2)}
                </strong>
                .
              </div>
            </div>
          )}

          {result.feasibility === 'impossible' && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-950 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Vượt ngưỡng 4.00 (Cần {result.requiredGpa4.toFixed(2)} / 4.00)
                </span>
              </div>
              <p className="text-xs text-rose-900 leading-relaxed">
                Với <span className="font-mono font-semibold">{result.remainingCredits}</span> tín chỉ còn lại, kể cả đạt tuyệt đối <span className="font-mono font-semibold">4.00</span> mọi môn thì GPA tích lũy tối đa chỉ đạt{' '}
                <span className="font-mono font-semibold">{result.maxPossibleGpa4.toFixed(2)}</span>.
              </p>
              <p className="text-xs text-rose-800 leading-relaxed">
                Gợi ý: Đăng ký học cải thiện các học phần điểm D/D+/C, học lại môn điểm F (nếu có), hoặc điều chỉnh mục tiêu về khoảng ≤{' '}
                <span className="font-mono font-semibold">{result.maxPossibleGpa4.toFixed(2)}</span>.
              </p>
            </div>
          )}

          {result.feasibility === 'no_credits' && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-2 text-xs">
              <Info className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span>
                Nhập số tín chỉ còn lại lớn hơn 0 để tính lộ trình GPA cần đạt cho các học kỳ tới.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
