import {
  AlertTriangle,
  BookOpen,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  Course,
  CourseComponents,
  CourseInputMode,
  GradeScaleItem,
  LetterGrade,
  TargetPlannerConfig,
} from '../types';
import {
  clamp,
  computeComponentScore10,
  GpaSummary,
  roundTo,
  TargetPlanResult,
} from '../utils/calculations';
import { GradeScalePanel } from './GradeScalePanel';
import { TargetPlannerPanel } from './TargetPlannerPanel';

interface GpaCalculatorProps {
  courses: Course[];
  onChangeCourses: (courses: Course[]) => void;
  gradeScale: GradeScaleItem[];
  scalePresetId: string;
  onSelectScalePreset: (presetId: string) => void;
  onUpdateScale: (scale: GradeScaleItem[]) => void;
  showScaleEditor: boolean;
  onToggleScaleEditor: () => void;
  onLoadSampleCourses: () => void;
  onClearAllCourses: () => void;
  gpaSummary: GpaSummary;
  targetPlanner: TargetPlannerConfig;
  targetPlan: TargetPlanResult;
  onChangeTargetPlanner: (updated: TargetPlannerConfig) => void;
}

const LETTER_OPTIONS: LetterGrade[] = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'];

function getLetterBadgeStyle(letter: LetterGrade): string {
  switch (letter) {
    case 'A+':
    case 'A':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'B+':
    case 'B':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'C+':
    case 'C':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'D+':
    case 'D':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'F':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

export function GpaCalculator({
  courses,
  onChangeCourses,
  gradeScale,
  scalePresetId,
  onSelectScalePreset,
  onUpdateScale,
  showScaleEditor,
  onToggleScaleEditor,
  onLoadSampleCourses,
  onClearAllCourses,
  gpaSummary,
  targetPlanner,
  targetPlan,
  onChangeTargetPlanner,
}: GpaCalculatorProps) {
  const handleAddCourse = () => {
    const newCourse: Course = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `Học phần ${courses.length + 1}`,
      credits: 3,
      inputMode: 'score10',
      score10: 8.0,
      letter: 'B+',
      components: {
        attendance: 9.0,
        midterm: 8.0,
        final: 8.0,
        wAttendance: 10,
        wMidterm: 30,
        wFinal: 60,
      },
    };
    onChangeCourses([...courses, newCourse]);
  };

  const handleDeleteCourse = (id: string) => {
    onChangeCourses(courses.filter((c) => c.id !== id));
  };

  const handleUpdateCourse = (id: string, patch: Partial<Course>) => {
    onChangeCourses(
      courses.map((c) => {
        if (c.id !== id) return c;
        return { ...c, ...patch };
      })
    );
  };

  const handleUpdateComponents = (id: string, patch: Partial<CourseComponents>) => {
    onChangeCourses(
      courses.map((c) => {
        if (c.id !== id) return c;
        const nextComp = { ...c.components, ...patch };
        const computed10 = computeComponentScore10(nextComp);
        return {
          ...c,
          components: nextComp,
          score10: computed10,
        };
      })
    );
  };

  return (
    <div className="space-y-6">
      {showScaleEditor && (
        <GradeScalePanel
          scale={gradeScale}
          presetId={scalePresetId}
          onSelectPreset={onSelectScalePreset}
          onUpdateScale={onUpdateScale}
          onClose={onToggleScaleEditor}
        />
      )}

      {/* Academic Warnings */}
      {gpaSummary.warnings.length > 0 && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-xs sm:text-sm text-amber-950">
            <div className="font-semibold text-amber-900">Lưu ý kết quả học tập</div>
            <ul className="list-disc pl-4 space-y-1">
              {gpaSummary.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Courses */}
        <section
          aria-label="Danh sách học phần học kỳ"
          className="xl:col-span-8 bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs"
        >
          <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-50/70 via-sky-50/40 to-white border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                Bảng điểm học phần học kỳ hiện tại
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Hỗ trợ nhập trực tiếp điểm hệ 10, điểm chữ hoặc tính tự động từ điểm thành phần.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleScaleEditor}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Thang điểm
              </button>
              <button
                type="button"
                onClick={onLoadSampleCourses}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Nạp dữ liệu môn học mẫu
              </button>
              <button
                type="button"
                onClick={onClearAllCourses}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Xóa toàn bộ để nhập mới
              </button>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="p-8 sm:p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Chưa có học phần nào trong học kỳ
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Thêm học phần mới để bắt đầu tính GPA học kỳ và GPA tích lũy, hoặc nạp nhanh bộ môn học minh họa.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddCourse}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Thêm học phần đầu tiên
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleCourses}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Nạp dữ liệu mẫu
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              <div className="hidden md:grid md:grid-cols-12 gap-3 px-5 py-2.5 bg-indigo-50/50 text-xs font-semibold text-indigo-950/80 border-b border-slate-100">
                <div className="col-span-4">Tên học phần</div>
                <div className="col-span-1 text-center">Tín chỉ</div>
                <div className="col-span-2">Cách nhập</div>
                <div className="col-span-2">Điểm nhập</div>
                <div className="col-span-2 text-right">Quy đổi (10 / Chữ / 4)</div>
                <div className="col-span-1 text-right">Xóa</div>
              </div>

              {gpaSummary.evaluatedCourses.map((item) => {
                const { course, resolvedScore10, resolvedLetter, resolvedGpa4, passed } = item;
                const weightSum =
                  course.components.wAttendance +
                  course.components.wMidterm +
                  course.components.wFinal;

                return (
                  <div
                    key={course.id}
                    className="p-4 sm:px-5 sm:py-3.5 hover:bg-sky-50/35 transition-colors"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                      <div className="md:col-span-4">
                        <label className="md:hidden block text-xs text-slate-500 mb-1">
                          Tên học phần
                        </label>
                        <input
                          type="text"
                          value={course.name}
                          onChange={(e) => handleUpdateCourse(course.id, { name: e.target.value })}
                          placeholder="Nhập tên học phần..."
                          className="w-full h-9 px-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 md:contents">
                        <div className="md:col-span-1">
                          <label className="md:hidden block text-xs text-slate-500 mb-1">
                            Số tín chỉ
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={15}
                            step={1}
                            value={Number.isNaN(course.credits) ? '' : course.credits}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              handleUpdateCourse(course.id, {
                                credits: Number.isNaN(v) ? 0 : Math.min(15, Math.max(0, v)),
                              });
                            }}
                            aria-label={`Số tín chỉ của ${course.name}`}
                            className="w-full h-9 px-2 text-center font-mono tabular-nums text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="md:hidden block text-xs text-slate-500 mb-1">
                            Cách nhập điểm
                          </label>
                          <select
                            value={course.inputMode}
                            onChange={(e) =>
                              handleUpdateCourse(course.id, {
                                inputMode: e.target.value as CourseInputMode,
                              })
                            }
                            aria-label={`Chế độ nhập điểm của ${course.name}`}
                            className="w-full h-9 px-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                          >
                            <option value="score10">Điểm hệ 10</option>
                            <option value="components">Thành phần</option>
                            <option value="letter">Điểm chữ</option>
                          </select>
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <label className="md:hidden block text-xs text-slate-500 mb-1">
                          Điểm nhập
                        </label>
                        {course.inputMode === 'score10' && (
                          <input
                            type="number"
                            min={0}
                            max={10}
                            step={0.1}
                            value={Number.isNaN(course.score10) ? '' : course.score10}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              handleUpdateCourse(course.id, {
                                score10: Number.isNaN(v) ? 0 : clamp(roundTo(v, 1), 0, 10),
                              });
                            }}
                            aria-label={`Điểm hệ 10 của ${course.name}`}
                            className="w-full h-9 px-2.5 font-mono tabular-nums text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        )}

                        {course.inputMode === 'letter' && (
                          <select
                            value={course.letter}
                            onChange={(e) =>
                              handleUpdateCourse(course.id, {
                                letter: e.target.value as LetterGrade,
                              })
                            }
                            aria-label={`Điểm chữ của ${course.name}`}
                            className="w-full h-9 px-2.5 font-mono font-semibold text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                          >
                            {LETTER_OPTIONS.map((lg) => (
                              <option key={lg} value={lg}>
                                {lg}
                              </option>
                            ))}
                          </select>
                        )}

                        {course.inputMode === 'components' && (
                          <div className="h-9 px-2.5 flex items-center justify-between bg-sky-50/70 border border-sky-200/80 rounded-lg text-xs text-sky-900">
                            <span>Tự tính:</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {resolvedScore10.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-2.5 md:col-span-3 pt-1 md:pt-0">
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono tabular-nums">
                          <span className="text-slate-600">
                            {course.inputMode === 'letter' ? '—' : resolvedScore10.toFixed(1)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">/</span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${getLetterBadgeStyle(
                              resolvedLetter
                            )}`}
                          >
                            {resolvedLetter}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">/</span>
                          <span
                            className={`font-semibold ${
                              passed ? 'text-blue-700' : 'text-rose-700'
                            }`}
                          >
                            {resolvedGpa4.toFixed(1)}
                          </span>
                          {!passed && (
                            <span className="text-xs font-sans font-semibold text-rose-700 ml-0.5">
                              F
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course.id)}
                          aria-label={`Xóa học phần ${course.name}`}
                          className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {course.inputMode === 'components' && (
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-sky-50/50 p-3 rounded-lg border border-sky-100">
                        <div className="flex items-center gap-2">
                          <label className="flex-1">
                            <span className="block text-xs text-slate-600 mb-1">
                              Quá trình / Chuyên cần
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              step={0.1}
                              value={course.components.attendance}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                handleUpdateComponents(course.id, {
                                  attendance: Number.isNaN(v) ? 0 : clamp(v, 0, 10),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                          <label className="w-16">
                            <span className="block text-xs text-slate-600 mb-1">%</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={5}
                              value={course.components.wAttendance}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                handleUpdateComponents(course.id, {
                                  wAttendance: Number.isNaN(v) ? 0 : clamp(v, 0, 100),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex-1">
                            <span className="block text-xs text-slate-600 mb-1">Giữa kỳ</span>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              step={0.1}
                              value={course.components.midterm}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                handleUpdateComponents(course.id, {
                                  midterm: Number.isNaN(v) ? 0 : clamp(v, 0, 10),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                          <label className="w-16">
                            <span className="block text-xs text-slate-600 mb-1">%</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={5}
                              value={course.components.wMidterm}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                handleUpdateComponents(course.id, {
                                  wMidterm: Number.isNaN(v) ? 0 : clamp(v, 0, 100),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex-1">
                            <span className="block text-xs text-slate-600 mb-1">Thi cuối kỳ</span>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              step={0.1}
                              value={course.components.final}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                handleUpdateComponents(course.id, {
                                  final: Number.isNaN(v) ? 0 : clamp(v, 0, 10),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                          <label className="w-16">
                            <span className="block text-xs text-slate-600 mb-1">%</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={5}
                              value={course.components.wFinal}
                              onChange={(e) => {
                                const v = parseInt(e.target.value, 10);
                                handleUpdateComponents(course.id, {
                                  wFinal: Number.isNaN(v) ? 0 : clamp(v, 0, 100),
                                });
                              }}
                              className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                            />
                          </label>
                        </div>

                        {weightSum !== 100 && (
                          <div className="sm:col-span-3 text-xs text-amber-700">
                            Lưu ý: Tổng tỷ trọng hiện là {weightSum}% (hệ thống tự chuẩn hóa theo tổng tỷ trọng).
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="p-4 sm:px-5 sm:py-4 bg-slate-50/90 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={handleAddCourse}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Thêm học phần
            </button>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums">
              <span>
                Đăng ký: <strong className="font-mono text-slate-900">{gpaSummary.semesterRegisteredCredits} TC</strong>
              </span>
              <span>
                Tích lũy kỳ này: <strong className="font-mono text-emerald-700">{gpaSummary.semesterPassedCredits} TC</strong>
              </span>
              <span>
                GPA kỳ: <strong className="font-mono text-blue-700">{gpaSummary.semesterGpa4.toFixed(2)}</strong>
              </span>
              <span>
                GPA tích lũy mới: <strong className="font-mono text-indigo-800">{gpaSummary.newCumulativeGpa4.toFixed(2)}</strong>
              </span>
            </div>
          </div>
        </section>

        <div className="xl:col-span-4">
          <TargetPlannerPanel
            config={targetPlanner}
            result={targetPlan}
            onChange={onChangeTargetPlanner}
          />
        </div>
      </div>
    </div>
  );
}
