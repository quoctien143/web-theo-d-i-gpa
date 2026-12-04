import { RotateCcw, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { CONDUCT_GROUPS, CONDUCT_PENALTIES } from '../data/presets';
import {
  clamp,
  ConductSummary,
  getSuggestedAcademicConductScore,
  SemanticTone,
} from '../utils/calculations';

interface ConductCalculatorProps {
  conductScores: Record<string, number>;
  penaltyScores: Record<string, number>;
  onChangeConductScore: (itemId: string, value: number) => void;
  onChangePenaltyScore: (penaltyId: string, value: number) => void;
  onResetConduct: () => void;
  onLoadSampleConduct: () => void;
  conductSummary: ConductSummary;
  semesterGpa4: number;
}

const GROUP_ACCENTS: Record<
  string,
  { headerBg: string; labelColor: string; barColor: string }
> = {
  g1: {
    headerBg: 'bg-sky-50/85 border-sky-100',
    labelColor: 'text-sky-700',
    barColor: 'bg-sky-600',
  },
  g2: {
    headerBg: 'bg-indigo-50/85 border-indigo-100',
    labelColor: 'text-indigo-700',
    barColor: 'bg-indigo-600',
  },
  g3: {
    headerBg: 'bg-teal-50/85 border-teal-100',
    labelColor: 'text-teal-700',
    barColor: 'bg-teal-600',
  },
  g4: {
    headerBg: 'bg-emerald-50/85 border-emerald-100',
    labelColor: 'text-emerald-700',
    barColor: 'bg-emerald-600',
  },
  g5: {
    headerBg: 'bg-amber-50/85 border-amber-100',
    labelColor: 'text-amber-800',
    barColor: 'bg-amber-600',
  },
};

function getBarColor(tone: SemanticTone): string {
  switch (tone) {
    case 'success':
      return 'bg-gradient-to-r from-emerald-600 to-teal-500';
    case 'info':
      return 'bg-gradient-to-r from-blue-600 to-sky-500';
    case 'warning':
      return 'bg-amber-500';
    case 'danger':
      return 'bg-rose-600';
  }
}

function getTextColor(tone: SemanticTone): string {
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

export function ConductCalculator({
  conductScores,
  penaltyScores,
  onChangeConductScore,
  onChangePenaltyScore,
  onResetConduct,
  onLoadSampleConduct,
  conductSummary,
  semesterGpa4,
}: ConductCalculatorProps) {
  const suggestedAcademicPts = getSuggestedAcademicConductScore(semesterGpa4);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-8 space-y-5">
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-2xs">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
              Bảng tự đánh giá Điểm rèn luyện sinh viên
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Gồm 5 nhóm tiêu chí đánh giá (tối đa 100 điểm) và mục điểm trừ vi phạm nếu có.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSampleConduct}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Điểm mẫu tham khảo
            </button>
            <button
              type="button"
              onClick={onResetConduct}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Đặt lại bảng điểm rèn luyện
            </button>
          </div>
        </div>

        {CONDUCT_GROUPS.map((group) => {
          const groupRes = conductSummary.groupResults[group.id];
          const pct = Math.min(100, Math.round((groupRes.cappedSum / group.maxPoints) * 100));
          const accent = GROUP_ACCENTS[group.id] || GROUP_ACCENTS.g1;

          return (
            <section
              key={group.id}
              aria-label={group.title}
              className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs"
            >
              <div
                className={`px-4 sm:px-5 py-3.5 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${accent.headerBg}`}
              >
                <div>
                  <span className={`text-xs font-semibold ${accent.labelColor}`}>
                    {group.indexLabel}
                  </span>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                    {group.title}
                  </h3>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-24 h-2 bg-white/80 border border-slate-200/70 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${accent.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {groupRes.cappedSum} / {group.maxPoints} đ
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((item) => {
                  const val = clamp(Math.round(conductScores[item.id] ?? 0), 0, item.maxPoints);
                  const midVal = Math.max(1, Math.round(item.maxPoints * 0.6));

                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:px-5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="text-sm font-medium text-slate-900">{item.title}</div>
                        <p className="text-xs text-slate-500 leading-relaxed">{item.hint}</p>
                        {item.isAcademicLink && (
                          <button
                            type="button"
                            onClick={() => onChangeConductScore(item.id, suggestedAcademicPts)}
                            className="inline-flex items-center gap-1.5 mt-1 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              Lấy theo GPA học kỳ ({semesterGpa4.toFixed(2)}) → {suggestedAcademicPts} điểm
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
                        <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
                          <button
                            type="button"
                            onClick={() => onChangeConductScore(item.id, 0)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              val === 0
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            0 đ
                          </button>
                          <button
                            type="button"
                            onClick={() => onChangeConductScore(item.id, midVal)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              val > 0 && val < item.maxPoints
                                ? 'bg-white text-sky-800 shadow-xs font-semibold'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Khá ({midVal})
                          </button>
                          <button
                            type="button"
                            onClick={() => onChangeConductScore(item.id, item.maxPoints)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              val === item.maxPoints
                                ? 'bg-teal-700 text-white shadow-xs font-semibold'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Tối đa ({item.maxPoints})
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={item.maxPoints}
                            step={1}
                            value={val}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              onChangeConductScore(
                                item.id,
                                Number.isNaN(parsed) ? 0 : clamp(parsed, 0, item.maxPoints)
                              );
                            }}
                            aria-label={`Điểm cho mục ${item.title}`}
                            className="w-14 h-9 px-2 text-center font-mono tabular-nums text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                          />
                          <span className="text-xs font-mono text-slate-400 tabular-nums">
                            /{item.maxPoints}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section
          aria-label="Điểm trừ vi phạm"
          className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs"
        >
          <div className="px-4 sm:px-5 py-3.5 bg-rose-50/75 border-b border-rose-100 flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-rose-700">Khấu trừ (nếu có)</span>
              <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                Điểm trừ vi phạm nội quy, quy chế
              </h3>
            </div>
            <span className="font-mono text-sm font-semibold text-rose-700 tabular-nums">
              -{conductSummary.totalDeductions} đ
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {CONDUCT_PENALTIES.map((penalty) => {
              const val = clamp(Math.round(penaltyScores[penalty.id] ?? 0), 0, penalty.maxDeduction);
              return (
                <div
                  key={penalty.id}
                  className="p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium text-slate-900">{penalty.title}</div>
                    <p className="text-xs text-slate-500">{penalty.hint}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-500">Điểm trừ:</span>
                    <input
                      type="number"
                      min={0}
                      max={penalty.maxDeduction}
                      step={1}
                      value={val}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        onChangePenaltyScore(
                          penalty.id,
                          Number.isNaN(parsed) ? 0 : clamp(parsed, 0, penalty.maxDeduction)
                        );
                      }}
                      aria-label={`Điểm trừ cho ${penalty.title}`}
                      className="w-16 h-9 px-2 text-center font-mono tabular-nums text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600 focus:bg-white"
                    />
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      / -{penalty.maxDeduction}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="xl:col-span-4 xl:sticky xl:top-36 bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-teal-50/85 via-emerald-50/45 to-white border-b border-slate-200/80 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Tổng hợp Điểm rèn luyện
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Cập nhật tức thì theo từng tiêu chí tự đánh giá.
            </p>
          </div>
          <span className="p-2 rounded-lg bg-teal-100/80 text-teal-700 shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          <div className="bg-gradient-to-br from-slate-50 via-teal-50/50 to-emerald-50/50 border border-teal-100 rounded-xl p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Tổng điểm cuối cùng</span>
              <span className={`text-sm font-semibold ${getTextColor(conductSummary.classification.tone)}`}>
                Xếp loại {conductSummary.classification.label}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono text-4xl font-bold text-teal-900 tabular-nums">
                {conductSummary.finalScore}
              </span>
              <span className="font-mono text-sm text-slate-500 tabular-nums">/ 100 điểm</span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2.5 bg-white/90 border border-slate-200/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${getBarColor(
                    conductSummary.classification.tone
                  )}`}
                  style={{ width: `${conductSummary.finalScore}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                <span>0</span>
                <span>35</span>
                <span>50</span>
                <span>65</span>
                <span>80</span>
                <span>90</span>
                <span>100</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="text-xs font-medium text-slate-500">Chi tiết theo nhóm tiêu chí</div>
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
              {CONDUCT_GROUPS.map((g) => {
                const res = conductSummary.groupResults[g.id];
                return (
                  <div key={g.id} className="px-3 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-700 truncate">
                      {g.indexLabel}: {g.title}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                      {res.cappedSum}/{g.maxPoints}
                    </span>
                  </div>
                );
              })}
              <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-teal-50/50">
                <span className="text-xs font-medium text-teal-900">Tổng điểm đạt trước trừ</span>
                <span className="font-mono text-xs font-semibold text-teal-900 tabular-nums">
                  {conductSummary.totalPositive}/100
                </span>
              </div>
              <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs text-rose-700">Tổng điểm trừ vi phạm</span>
                <span className="font-mono text-xs font-semibold text-rose-700 tabular-nums">
                  -{conductSummary.totalDeductions}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-medium text-slate-500">Khung xếp loại rèn luyện</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-emerald-700 font-medium">Xuất sắc</span>
                <span className="font-mono tabular-nums text-slate-900">90 – 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-700 font-medium">Tốt</span>
                <span className="font-mono tabular-nums text-slate-900">80 – 89</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700 font-medium">Khá</span>
                <span className="font-mono tabular-nums text-slate-900">65 – 79</span>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-700 font-medium">Trung bình</span>
                <span className="font-mono tabular-nums text-slate-900">50 – 64</span>
              </div>
              <div className="flex justify-between">
                <span className="text-rose-700 font-medium">Yếu</span>
                <span className="font-mono tabular-nums text-slate-900">35 – 49</span>
              </div>
              <div className="flex justify-between">
                <span className="text-rose-700 font-medium">Kém</span>
                <span className="font-mono tabular-nums text-slate-900">&lt; 35</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
