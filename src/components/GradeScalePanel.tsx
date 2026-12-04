import { RotateCcw, X } from 'lucide-react';
import { GRADE_SCALE_PRESETS } from '../data/presets';
import { GradeScaleItem } from '../types';
import { clamp, roundTo } from '../utils/calculations';

interface GradeScalePanelProps {
  scale: GradeScaleItem[];
  presetId: string;
  onSelectPreset: (presetId: string) => void;
  onUpdateScale: (scale: GradeScaleItem[]) => void;
  onClose: () => void;
}

export function GradeScalePanel({
  scale,
  presetId,
  onSelectPreset,
  onUpdateScale,
  onClose,
}: GradeScalePanelProps) {
  const handleCellChange = (idx: number, field: 'min10' | 'gpa4', rawValue: string) => {
    const parsed = parseFloat(rawValue);
    const next = scale.map((item, i) => {
      if (i !== idx) return item;
      if (field === 'min10') {
        const val = Number.isNaN(parsed) ? 0 : clamp(roundTo(parsed, 1), 0, 10);
        return { ...item, min10: val };
      }
      const val = Number.isNaN(parsed) ? 0 : clamp(roundTo(parsed, 2), 0, 4);
      return { ...item, gpa4: val };
    });
    onUpdateScale(next);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Tùy chỉnh thang quy đổi điểm (Hệ 10 → Điểm chữ &amp; Hệ 4.0)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn nhanh mẫu quy chế hoặc chỉnh trực tiếp ngưỡng điểm hệ 10 và hệ số 4.0 cho từng bậc.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectPreset('standard-moet')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Mặc định
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng thang quy đổi"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
        {GRADE_SCALE_PRESETS.map((preset) => {
          const isSelected = presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900">{preset.name}</div>
              <div className="text-xs text-slate-600 mt-1">{preset.description}</div>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
              <th className="py-2 px-3 text-left">Điểm chữ</th>
              <th className="py-2 px-3 text-left">Mô tả mức độ</th>
              <th className="py-2 px-3 text-right">Ngưỡng tối thiểu (Hệ 10)</th>
              <th className="py-2 px-3 text-right">Điểm quy đổi (Hệ 4.0)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scale.map((row, idx) => (
              <tr key={row.letter} className="hover:bg-slate-50/60">
                <td className="py-2 px-3 font-mono font-semibold text-slate-900">{row.letter}</td>
                <td className="py-2 px-3 text-slate-600">{row.description}</td>
                <td className="py-2 px-3 text-right">
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    disabled={row.letter === 'F'}
                    value={row.min10}
                    onChange={(e) => handleCellChange(idx, 'min10', e.target.value)}
                    className="w-20 h-8 px-2 text-right font-mono tabular-nums text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
                  />
                </td>
                <td className="py-2 px-3 text-right">
                  <input
                    type="number"
                    min={0}
                    max={4}
                    step={0.1}
                    disabled={row.letter === 'F'}
                    value={row.gpa4}
                    onChange={(e) => handleCellChange(idx, 'gpa4', e.target.value)}
                    className="w-20 h-8 px-2 text-right font-mono tabular-nums text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
