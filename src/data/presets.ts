import {
  ConductGroup,
  ConductPenaltyItem,
  Course,
  GradeScaleItem,
  StudentProfile,
  TargetPlannerConfig,
} from '../types';

export const HUE_ED_MAJORS: string[] = [
  'Công nghệ thông tin',
  'Sư phạm Tin học',
  'Sư phạm Toán học',
  'Sư phạm Ngữ văn',
  'Sư phạm Tiếng Anh',
  'Sư phạm Vật lý',
  'Sư phạm Hóa học',
  'Sư phạm Sinh học',
  'Sư phạm Lịch sử',
  'Sư phạm Địa lý',
  'Giáo dục Tiểu học',
  'Giáo dục Mầm non',
  'Giáo dục Chính trị',
  'Tâm lý học giáo dục',
];

export const COHORT_OPTIONS: string[] = [
  'K46 (2022–2026)',
  'K47 (2023–2027)',
  'K48 (2024–2028)',
  'K49 (2025–2029)',
  'K50 (2026–2030)',
];

export const SEMESTER_OPTIONS: string[] = [
  'Học kỳ 1 (2026–2027)',
  'Học kỳ 2 (2026–2027)',
  'Học kỳ Hè (2026–2027)',
  'Học kỳ 1 (2025–2026)',
  'Học kỳ 2 (2025–2026)',
];

export interface ScalePreset {
  id: string;
  name: string;
  description: string;
  scale: GradeScaleItem[];
}

export const GRADE_SCALE_PRESETS: ScalePreset[] = [
  {
    id: 'standard-moet',
    name: 'Thang chuẩn ĐH Việt Nam (A+ & A = 4.0)',
    description: 'Phổ biến theo quy chế tín chỉ hiện hành (A+ từ 9.0, A từ 8.5 đều quy đổi 4.0).',
    scale: [
      { letter: 'A+', min10: 9.0, gpa4: 4.0, description: 'Xuất sắc vượt trội' },
      { letter: 'A', min10: 8.5, gpa4: 4.0, description: 'Giỏi / Xuất sắc' },
      { letter: 'B+', min10: 8.0, gpa4: 3.5, description: 'Khá giỏi' },
      { letter: 'B', min10: 7.0, gpa4: 3.0, description: 'Khá' },
      { letter: 'C+', min10: 6.5, gpa4: 2.5, description: 'Trung bình khá' },
      { letter: 'C', min10: 5.5, gpa4: 2.0, description: 'Trung bình' },
      { letter: 'D+', min10: 5.0, gpa4: 1.5, description: 'Trung bình yếu' },
      { letter: 'D', min10: 4.0, gpa4: 1.0, description: 'Đạt ngưỡng tối thiểu' },
      { letter: 'F', min10: 0.0, gpa4: 0.0, description: 'Không đạt (Học lại)' },
    ],
  },
  {
    id: 'differentiated-a',
    name: 'Thang phân bậc A+ / A (A+ = 4.0, A = 3.7)',
    description: 'Tách bậc A+ (9.0–10: 4.0) và A (8.5–8.9: 3.7) theo quy chế mở rộng.',
    scale: [
      { letter: 'A+', min10: 9.0, gpa4: 4.0, description: 'Xuất sắc' },
      { letter: 'A', min10: 8.5, gpa4: 3.7, description: 'Giỏi' },
      { letter: 'B+', min10: 8.0, gpa4: 3.5, description: 'Khá giỏi' },
      { letter: 'B', min10: 7.0, gpa4: 3.0, description: 'Khá' },
      { letter: 'C+', min10: 6.5, gpa4: 2.5, description: 'Trung bình khá' },
      { letter: 'C', min10: 5.5, gpa4: 2.0, description: 'Trung bình' },
      { letter: 'D+', min10: 5.0, gpa4: 1.5, description: 'Trung bình yếu' },
      { letter: 'D', min10: 4.0, gpa4: 1.0, description: 'Đạt tối thiểu' },
      { letter: 'F', min10: 0.0, gpa4: 0.0, description: 'Không đạt (Học lại)' },
    ],
  },
];

export const DEFAULT_PROFILE: StudentProfile = {
  major: 'Sư phạm Toán học',
  cohort: 'K47 (2023–2027)',
  currentSemester: 'Học kỳ 1 (2026–2027)',
  priorGpa: 3.12,
  priorCredits: 68,
};

export const SAMPLE_COURSES: Course[] = [
  {
    id: 'c-1',
    name: 'Giải tích hàm nhiều biến',
    credits: 3,
    inputMode: 'score10',
    score10: 8.6,
    letter: 'A',
    components: {
      attendance: 9.0,
      midterm: 8.5,
      final: 8.5,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
  {
    id: 'c-2',
    name: 'Phương pháp dạy học môn Toán',
    credits: 3,
    inputMode: 'components',
    score10: 8.2,
    letter: 'B+',
    components: {
      attendance: 9.0,
      midterm: 8.0,
      final: 8.2,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
  {
    id: 'c-3',
    name: 'Tâm lý học sư phạm',
    credits: 2,
    inputMode: 'score10',
    score10: 7.8,
    letter: 'B',
    components: {
      attendance: 8.5,
      midterm: 7.5,
      final: 7.8,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
  {
    id: 'c-4',
    name: 'Ứng dụng CNTT trong dạy học',
    credits: 2,
    inputMode: 'letter',
    score10: 9.3,
    letter: 'A+',
    components: {
      attendance: 9.5,
      midterm: 9.0,
      final: 9.3,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
  {
    id: 'c-5',
    name: 'Đại số tuyến tính nâng cao',
    credits: 3,
    inputMode: 'score10',
    score10: 6.7,
    letter: 'C+',
    components: {
      attendance: 8.0,
      midterm: 6.5,
      final: 6.6,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
  {
    id: 'c-6',
    name: 'Tiếng Anh chuyên ngành',
    credits: 3,
    inputMode: 'score10',
    score10: 7.4,
    letter: 'B',
    components: {
      attendance: 8.0,
      midterm: 7.0,
      final: 7.5,
      wAttendance: 10,
      wMidterm: 30,
      wFinal: 60,
    },
  },
];

export const DEFAULT_TARGET_PLANNER: TargetPlannerConfig = {
  targetGpa: 3.3,
  remainingMode: 'semesters',
  remainingCredits: 48,
  remainingSemesters: 3,
  creditsPerSemester: 16,
  includeCurrentSemester: true,
};

export const CONDUCT_GROUPS: ConductGroup[] = [
  {
    id: 'g1',
    indexLabel: 'Mục 1',
    title: 'Ý thức tham gia học tập',
    maxPoints: 20,
    items: [
      {
        id: 'g1-attendance',
        title: 'Đi học chuyên cần, đúng giờ, chuẩn bị bài đầy đủ',
        hint: 'Không nghỉ học không phép, tích cực phát biểu xây dựng bài trên giảng đường.',
        maxPoints: 5,
      },
      {
        id: 'g1-academic-club',
        title: 'Tham gia CLB học thuật, Olympic, NCKH sinh viên',
        hint: 'Có tham gia sinh hoạt chuyên đề, viết bài khoa học hoặc hội thảo cấp Khoa/Trường.',
        maxPoints: 5,
      },
      {
        id: 'g1-gpa-result',
        title: 'Kết quả học tập trong học kỳ (quy đổi theo GPA)',
        hint: 'Xuất sắc (≥3.6): 8đ · Giỏi (≥3.2): 7đ · Khá (≥2.5): 6đ · TB (≥2.0): 4đ · Dưới 2.0: 2đ.',
        maxPoints: 8,
        isAcademicLink: true,
      },
      {
        id: 'g1-exam-rules',
        title: 'Chấp hành nghiêm túc quy chế thi, kiểm tra',
        hint: 'Không vi phạm quy chế thi kết thúc học phần và đánh giá quá trình.',
        maxPoints: 2,
      },
    ],
  },
  {
    id: 'g2',
    indexLabel: 'Mục 2',
    title: 'Ý thức chấp hành nội quy, quy chế, quy định trong Nhà trường',
    maxPoints: 25,
    items: [
      {
        id: 'g2-regulations',
        title: 'Chấp hành quy chế đào tạo, nội quy giảng đường & thư viện',
        hint: 'Đeo thẻ sinh viên khi vào trường, trang phục lịch sự, giữ gìn tài sản công.',
        maxPoints: 10,
      },
      {
        id: 'g2-tuition',
        title: 'Hoàn thành học phí, BHYT và các nghĩa vụ hành chính đúng hạn',
        hint: 'Nộp học phí/miễn giảm đúng quy định, tham gia BHYT bắt buộc đầy đủ.',
        maxPoints: 8,
      },
      {
        id: 'g2-civic-week',
        title: 'Tham gia Tuần sinh hoạt công dân & cập nhật hồ sơ sinh viên',
        hint: 'Tham dự đầy đủ các buổi phổ biến nội quy đầu năm học/khóa học.',
        maxPoints: 7,
      },
    ],
  },
  {
    id: 'g3',
    indexLabel: 'Mục 3',
    title: 'Ý thức tham gia hoạt động chính trị, xã hội, văn hóa, thể thao & phòng chống tệ nạn',
    maxPoints: 20,
    items: [
      {
        id: 'g3-political',
        title: 'Tham gia sinh hoạt chính trị, học tập nghị quyết, hoạt động Đoàn – Hội',
        hint: 'Sinh hoạt chi đoàn định kỳ, hội nghị học tập tư tưởng, đạo đức, phong cách Hồ Chí Minh.',
        maxPoints: 6,
      },
      {
        id: 'g3-culture-sports',
        title: 'Tham gia hoạt động văn hóa, văn nghệ, thể dục thể thao',
        hint: 'Hội diễn văn nghệ 20/11, giải thể thao sinh viên cấp Khoa/Trường.',
        maxPoints: 6,
      },
      {
        id: 'g3-volunteer',
        title: 'Tham gia hoạt động tình nguyện, phục vụ cộng đồng',
        hint: 'Tiếp sức mùa thi, Mùa hè xanh, hiến máu nhân đạo, Chủ nhật xanh.',
        maxPoints: 5,
      },
      {
        id: 'g3-safety',
        title: 'Tuyên truyền phòng chống tệ nạn xã hội, an toàn giao thông',
        hint: 'Ký cam kết và tham gia các buổi tập huấn kỹ năng phòng chống tệ nạn.',
        maxPoints: 3,
      },
    ],
  },
  {
    id: 'g4',
    indexLabel: 'Mục 4',
    title: 'Ý thức công dân trong quan hệ cộng đồng',
    maxPoints: 25,
    items: [
      {
        id: 'g4-law',
        title: 'Chấp hành pháp luật Nhà nước & quy định nơi cư trú (KTX/ngoại trú)',
        hint: 'Đăng ký tạm trú đầy đủ, giữ gìn an ninh trật tự tại khu dân cư hoặc KTX.',
        maxPoints: 10,
      },
      {
        id: 'g4-solidarity',
        title: 'Tinh thần tương thân tương ái, giúp đỡ bạn bè & cộng đồng',
        hint: 'Hỗ trợ bạn học tập, tham gia các hoạt động thiện nguyện, quyên góp.',
        maxPoints: 10,
      },
      {
        id: 'g4-pedagogy-manner',
        title: 'Tác phong chuẩn mực sư phạm, ứng xử văn minh trên không gian mạng',
        hint: 'Giao tiếp tôn trọng giảng viên, cán bộ và bạn bè; chia sẻ thông tin lành mạnh.',
        maxPoints: 5,
      },
    ],
  },
  {
    id: 'g5',
    indexLabel: 'Mục 5',
    title: 'Công tác cán bộ lớp, đoàn thể hoặc thành tích đặc biệt',
    maxPoints: 10,
    items: [
      {
        id: 'g5-leadership',
        title: 'Ban cán sự lớp, BCH Chi đoàn, Chi hội, Ban chủ nhiệm CLB',
        hint: 'Hoàn thành tốt nhiệm vụ được giao, tích cực kết nối thông tin với cố vấn học tập.',
        maxPoints: 5,
      },
      {
        id: 'g5-awards',
        title: 'Đạt danh hiệu Sinh viên 5 tốt, giấy khen, giải thưởng các cấp',
        hint: 'Giải thưởng NCKH, Nghiệp vụ sư phạm, Olympic, khen thưởng đột xuất.',
        maxPoints: 5,
      },
    ],
  },
];

export const CONDUCT_PENALTIES: ConductPenaltyItem[] = [
  {
    id: 'p-absence',
    title: 'Nghỉ học không phép hoặc đi muộn nhiều buổi',
    hint: 'Trừ tối đa 5 điểm tùy mức độ nhắc nhở của giảng viên/cố vấn.',
    maxDeduction: 5,
  },
  {
    id: 'p-rules',
    title: 'Vi phạm nội quy lớp học, thư viện, KTX hoặc trễ hạn học phí',
    hint: 'Trừ tối đa 10 điểm khi có biên bản nhắc nhở từ phòng Công tác sinh viên.',
    maxDeduction: 10,
  },
  {
    id: 'p-discipline',
    title: 'Bị khiển trách, cảnh cáo kỷ luật hoặc vi phạm quy chế thi',
    hint: 'Trừ tối đa 20 điểm theo quyết định kỷ luật của Nhà trường.',
    maxDeduction: 20,
  },
];

export const SAMPLE_CONDUCT_SCORES: Record<string, number> = {
  'g1-attendance': 5,
  'g1-academic-club': 3,
  'g1-gpa-result': 7,
  'g1-exam-rules': 2,
  'g2-regulations': 10,
  'g2-tuition': 8,
  'g2-civic-week': 6,
  'g3-political': 6,
  'g3-culture-sports': 5,
  'g3-volunteer': 4,
  'g3-safety': 3,
  'g4-law': 10,
  'g4-solidarity': 8,
  'g4-pedagogy-manner': 5,
  'g5-leadership': 3,
  'g5-awards': 2,
};

export const SAMPLE_PENALTY_SCORES: Record<string, number> = {
  'p-absence': 0,
  'p-rules': 0,
  'p-discipline': 0,
};

export const EMPTY_CONDUCT_SCORES: Record<string, number> = CONDUCT_GROUPS.reduce(
  (acc, group) => {
    group.items.forEach((item) => {
      acc[item.id] = 0;
    });
    return acc;
  },
  {} as Record<string, number>
);
