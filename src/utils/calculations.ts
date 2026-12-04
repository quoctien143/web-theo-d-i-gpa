import {
  ConductGroup,
  ConductPenaltyItem,
  Course,
  CourseComponents,
  GradeScaleItem,
  LetterGrade,
  StudentProfile,
  TargetPlannerConfig,
} from '../types';

export type SemanticTone = 'success' | 'info' | 'warning' | 'danger';

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

export function computeComponentScore10(c: CourseComponents): number {
  const totalWeight = c.wAttendance + c.wMidterm + c.wFinal;
  if (totalWeight <= 0) return 0;
  const raw =
    (c.attendance * c.wAttendance + c.midterm * c.wMidterm + c.final * c.wFinal) / totalWeight;
  return roundTo(clamp(raw, 0, 10), 1);
}

export function sortScaleDescending(scale: GradeScaleItem[]): GradeScaleItem[] {
  return [...scale].sort((a, b) => b.min10 - a.min10);
}

export function convertScore10ToScale(score10: number, scale: GradeScaleItem[]): GradeScaleItem {
  const clamped = clamp(roundTo(score10, 1), 0, 10);
  const sorted = sortScaleDescending(scale);
  for (const item of sorted) {
    if (clamped >= item.min10) {
      return item;
    }
  }
  return sorted[sorted.length - 1];
}

export function convertLetterToScale(letter: LetterGrade, scale: GradeScaleItem[]): GradeScaleItem {
  const found = scale.find((item) => item.letter === letter);
  return found || scale[scale.length - 1];
}

export function getRepresentativeScore10ForLetter(
  letter: LetterGrade,
  scale: GradeScaleItem[]
): number {
  const sorted = sortScaleDescending(scale);
  const idx = sorted.findIndex((item) => item.letter === letter);
  if (idx === -1) return 0;
  const current = sorted[idx];
  if (current.letter === 'F') return 2.5;
  const upperBound = idx === 0 ? 10.0 : Math.max(current.min10, sorted[idx - 1].min10 - 0.1);
  return roundTo((current.min10 + upperBound) / 2, 1);
}

export interface EvaluatedCourse {
  course: Course;
  resolvedScore10: number;
  resolvedLetter: LetterGrade;
  resolvedGpa4: number;
  passed: boolean;
  qualityPoints4: number;
  qualityPoints10: number;
}

export function evaluateCourse(course: Course, scale: GradeScaleItem[]): EvaluatedCourse {
  let resolvedScore10 = 0;
  let scaleItem: GradeScaleItem;

  if (course.inputMode === 'components') {
    resolvedScore10 = computeComponentScore10(course.components);
    scaleItem = convertScore10ToScale(resolvedScore10, scale);
  } else if (course.inputMode === 'letter') {
    scaleItem = convertLetterToScale(course.letter, scale);
    resolvedScore10 = getRepresentativeScore10ForLetter(course.letter, scale);
  } else {
    resolvedScore10 = clamp(roundTo(course.score10, 1), 0, 10);
    scaleItem = convertScore10ToScale(resolvedScore10, scale);
  }

  const credits = Math.max(0, Math.round(course.credits || 0));
  const passed = scaleItem.letter !== 'F' && scaleItem.gpa4 > 0;

  return {
    course,
    resolvedScore10,
    resolvedLetter: scaleItem.letter,
    resolvedGpa4: scaleItem.gpa4,
    passed,
    qualityPoints4: credits * scaleItem.gpa4,
    qualityPoints10: credits * resolvedScore10,
  };
}

export interface AcademicClassification {
  label: string;
  tone: SemanticTone;
}

export function getAcademicClassification(gpa4: number): AcademicClassification {
  if (gpa4 >= 3.6) return { label: 'Xuất sắc', tone: 'success' };
  if (gpa4 >= 3.2) return { label: 'Giỏi', tone: 'success' };
  if (gpa4 >= 2.5) return { label: 'Khá', tone: 'info' };
  if (gpa4 >= 2.0) return { label: 'Trung bình', tone: 'warning' };
  if (gpa4 >= 1.0) return { label: 'Yếu', tone: 'danger' };
  return { label: 'Kém', tone: 'danger' };
}

export interface GpaSummary {
  evaluatedCourses: EvaluatedCourse[];
  semesterRegisteredCredits: number;
  semesterPassedCredits: number;
  semesterFailedCount: number;
  failedCourseNames: string[];
  semesterQualityPoints4: number;
  semesterGpa4: number;
  semesterAvg10: number;
  semesterClassification: AcademicClassification;
  newCumulativeGpaCredits: number;
  newCumulativePassedCredits: number;
  newCumulativeQualityPoints4: number;
  newCumulativeGpa4: number;
  cumulativeClassification: AcademicClassification;
  warnings: string[];
}

export function calculateGpaSummary(
  courses: Course[],
  scale: GradeScaleItem[],
  profile: StudentProfile
): GpaSummary {
  const evaluatedCourses = courses.map((c) => evaluateCourse(c, scale));

  let semesterRegisteredCredits = 0;
  let semesterPassedCredits = 0;
  let semesterQualityPoints4 = 0;
  let semesterQualityPoints10 = 0;
  const failedCourseNames: string[] = [];

  for (const item of evaluatedCourses) {
    const cr = Math.max(0, Math.round(item.course.credits || 0));
    semesterRegisteredCredits += cr;
    semesterQualityPoints4 += item.qualityPoints4;
    semesterQualityPoints10 += item.qualityPoints10;

    if (item.passed) {
      semesterPassedCredits += cr;
    } else if (cr > 0) {
      failedCourseNames.push(item.course.name.trim() || 'Học phần chưa đặt tên');
    }
  }

  const semesterGpa4 =
    semesterRegisteredCredits > 0 ? roundTo(semesterQualityPoints4 / semesterRegisteredCredits, 2) : 0;
  const semesterAvg10 =
    semesterRegisteredCredits > 0 ? roundTo(semesterQualityPoints10 / semesterRegisteredCredits, 2) : 0;

  const priorCredits = Math.max(0, Math.round(profile.priorCredits || 0));
  const priorGpa = clamp(profile.priorGpa || 0, 0, 4);
  const priorQualityPoints4 = priorCredits * priorGpa;

  const newCumulativeGpaCredits = priorCredits + semesterRegisteredCredits;
  const newCumulativePassedCredits = priorCredits + semesterPassedCredits;
  const newCumulativeQualityPoints4 = priorQualityPoints4 + semesterQualityPoints4;
  const newCumulativeGpa4 =
    newCumulativeGpaCredits > 0
      ? roundTo(newCumulativeQualityPoints4 / newCumulativeGpaCredits, 2)
      : 0;

  const semesterClassification = getAcademicClassification(semesterGpa4);
  const cumulativeClassification = getAcademicClassification(newCumulativeGpa4);

  const warnings: string[] = [];
  if (failedCourseNames.length > 0) {
    warnings.push(
      `Có ${failedCourseNames.length} học phần điểm F chưa đạt (${failedCourseNames.join(', ')}). Cần đăng ký học lại để cải thiện tín chỉ tích lũy.`
    );
  }
  if (semesterRegisteredCredits > 0 && semesterGpa4 < 2.0) {
    warnings.push(
      `GPA học kỳ hiện tại (${semesterGpa4.toFixed(2)}) đang dưới ngưỡng trung bình 2.00 — lưu ý nguy cơ cảnh báo học vụ.`
    );
  }
  if (newCumulativeGpaCredits > 0 && newCumulativeGpa4 < 2.0) {
    warnings.push(
      `GPA tích lũy dự kiến (${newCumulativeGpa4.toFixed(2)}) dưới 2.00 — chưa đạt ngưỡng xét tốt nghiệp chuẩn (cần ≥ 2.00).`
    );
  }

  return {
    evaluatedCourses,
    semesterRegisteredCredits,
    semesterPassedCredits,
    semesterFailedCount: failedCourseNames.length,
    failedCourseNames,
    semesterQualityPoints4,
    semesterGpa4,
    semesterAvg10,
    semesterClassification,
    newCumulativeGpaCredits,
    newCumulativePassedCredits,
    newCumulativeQualityPoints4,
    newCumulativeGpa4,
    cumulativeClassification,
    warnings,
  };
}

export type TargetFeasibility = 'achieved' | 'feasible' | 'impossible' | 'no_credits';

export interface TargetPlanResult {
  targetGpa: number;
  baseCredits: number;
  baseQualityPoints4: number;
  remainingCredits: number;
  totalProjectedCredits: number;
  neededQualityPointsRemaining: number;
  requiredGpa4: number;
  feasibility: TargetFeasibility;
  equivalentLetter: LetterGrade | null;
  difficultyLabel: string;
  maxPossibleGpa4: number;
  currentBaseGpa4: number;
}

export function findEquivalentLetterForGpa4(gpa4: number, scale: GradeScaleItem[]): LetterGrade {
  const sorted = [...scale].sort((a, b) => b.gpa4 - a.gpa4);
  let closest = sorted[0];
  let minDiff = Math.abs(sorted[0].gpa4 - gpa4);
  for (const item of sorted) {
    const diff = Math.abs(item.gpa4 - gpa4);
    if (diff < minDiff) {
      minDiff = diff;
      closest = item;
    }
  }
  return closest.letter;
}

export function calculateTargetPlan(
  summary: GpaSummary,
  profile: StudentProfile,
  planner: TargetPlannerConfig,
  scale: GradeScaleItem[]
): TargetPlanResult {
  const targetGpa = clamp(planner.targetGpa || 0, 0, 4);
  const priorCredits = Math.max(0, Math.round(profile.priorCredits || 0));
  const priorGpa = clamp(profile.priorGpa || 0, 0, 4);

  const baseCredits = planner.includeCurrentSemester
    ? summary.newCumulativeGpaCredits
    : priorCredits;

  const baseQualityPoints4 = planner.includeCurrentSemester
    ? summary.newCumulativeQualityPoints4
    : priorCredits * priorGpa;

  const currentBaseGpa4 = baseCredits > 0 ? roundTo(baseQualityPoints4 / baseCredits, 2) : 0;

  const remainingCredits =
    planner.remainingMode === 'credits'
      ? Math.max(0, Math.round(planner.remainingCredits || 0))
      : Math.max(0, Math.round(planner.remainingSemesters || 0)) *
        Math.max(0, Math.round(planner.creditsPerSemester || 0));

  const totalProjectedCredits = baseCredits + remainingCredits;
  const maxPossibleGpa4 =
    totalProjectedCredits > 0
      ? roundTo((baseQualityPoints4 + remainingCredits * 4.0) / totalProjectedCredits, 2)
      : currentBaseGpa4;

  if (remainingCredits <= 0) {
    return {
      targetGpa,
      baseCredits,
      baseQualityPoints4,
      remainingCredits: 0,
      totalProjectedCredits,
      neededQualityPointsRemaining: 0,
      requiredGpa4: 0,
      feasibility: currentBaseGpa4 >= targetGpa && baseCredits > 0 ? 'achieved' : 'no_credits',
      equivalentLetter: null,
      difficultyLabel: 'Chưa có tín chỉ còn lại',
      maxPossibleGpa4,
      currentBaseGpa4,
    };
  }

  const targetTotalQuality = targetGpa * totalProjectedCredits;
  const neededQualityPointsRemaining = targetTotalQuality - baseQualityPoints4;
  const rawRequiredGpa4 = neededQualityPointsRemaining / remainingCredits;
  const requiredGpa4 = roundTo(rawRequiredGpa4, 2);

  if (rawRequiredGpa4 <= 0) {
    return {
      targetGpa,
      baseCredits,
      baseQualityPoints4,
      remainingCredits,
      totalProjectedCredits,
      neededQualityPointsRemaining,
      requiredGpa4: 0,
      feasibility: 'achieved',
      equivalentLetter: 'D',
      difficultyLabel: 'Đã vượt ngưỡng mục tiêu',
      maxPossibleGpa4,
      currentBaseGpa4,
    };
  }

  if (rawRequiredGpa4 > 4.0) {
    return {
      targetGpa,
      baseCredits,
      baseQualityPoints4,
      remainingCredits,
      totalProjectedCredits,
      neededQualityPointsRemaining,
      requiredGpa4,
      feasibility: 'impossible',
      equivalentLetter: null,
      difficultyLabel: 'Vượt ngưỡng tối đa 4.00',
      maxPossibleGpa4,
      currentBaseGpa4,
    };
  }

  const equivalentLetter = findEquivalentLetterForGpa4(requiredGpa4, scale);
  let difficultyLabel = 'Nhẹ nhàng, dễ duy trì';
  if (requiredGpa4 >= 3.7) {
    difficultyLabel = 'Rất thử thách (cần gần như toàn điểm A/A+)';
  } else if (requiredGpa4 >= 3.2) {
    difficultyLabel = 'Cần tập trung cao (phần lớn điểm B+ đến A)';
  } else if (requiredGpa4 >= 2.5) {
    difficultyLabel = 'Khả thi, vừa sức (trung bình mức B / C+)';
  }

  return {
    targetGpa,
    baseCredits,
    baseQualityPoints4,
    remainingCredits,
    totalProjectedCredits,
    neededQualityPointsRemaining,
    requiredGpa4,
    feasibility: 'feasible',
    equivalentLetter,
    difficultyLabel,
    maxPossibleGpa4,
    currentBaseGpa4,
  };
}

export interface ConductClassification {
  label: string;
  tone: SemanticTone;
}

export function getConductClassification(score: number): ConductClassification {
  if (score >= 90) return { label: 'Xuất sắc', tone: 'success' };
  if (score >= 80) return { label: 'Tốt', tone: 'success' };
  if (score >= 65) return { label: 'Khá', tone: 'info' };
  if (score >= 50) return { label: 'Trung bình', tone: 'warning' };
  if (score >= 35) return { label: 'Yếu', tone: 'danger' };
  return { label: 'Kém', tone: 'danger' };
}

export interface ConductGroupResult {
  groupId: string;
  rawSum: number;
  cappedSum: number;
  maxPoints: number;
}

export interface ConductSummary {
  groupResults: Record<string, ConductGroupResult>;
  totalPositive: number;
  totalDeductions: number;
  finalScore: number;
  classification: ConductClassification;
}

export function calculateConductSummary(
  groups: ConductGroup[],
  penalties: ConductPenaltyItem[],
  scores: Record<string, number>,
  penaltyValues: Record<string, number>
): ConductSummary {
  const groupResults: Record<string, ConductGroupResult> = {};
  let totalPositive = 0;

  for (const group of groups) {
    let rawSum = 0;
    for (const item of group.items) {
      const val = clamp(Math.round(scores[item.id] ?? 0), 0, item.maxPoints);
      rawSum += val;
    }
    const cappedSum = Math.min(group.maxPoints, rawSum);
    groupResults[group.id] = {
      groupId: group.id,
      rawSum,
      cappedSum,
      maxPoints: group.maxPoints,
    };
    totalPositive += cappedSum;
  }

  let totalDeductions = 0;
  for (const p of penalties) {
    totalDeductions += clamp(Math.round(penaltyValues[p.id] ?? 0), 0, p.maxDeduction);
  }

  const finalScore = clamp(totalPositive - totalDeductions, 0, 100);
  const classification = getConductClassification(finalScore);

  return {
    groupResults,
    totalPositive,
    totalDeductions,
    finalScore,
    classification,
  };
}

export function getSuggestedAcademicConductScore(semesterGpa4: number): number {
  if (semesterGpa4 >= 3.6) return 8;
  if (semesterGpa4 >= 3.2) return 7;
  if (semesterGpa4 >= 2.5) return 6;
  if (semesterGpa4 >= 2.0) return 4;
  return 2;
}
