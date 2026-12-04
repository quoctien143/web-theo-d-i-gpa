import { useState, FormEvent } from 'react';
import { AlertCircle, ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck } from 'lucide-react';
import { HUE_ED_MAJORS } from '../data/presets';
import { AuthUser } from '../types';
import {
  DEMO_CREDENTIALS,
  loginAsDemoStudent,
  loginWithCredentials,
  registerStudentAccount,
} from '../utils/auth';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

type AuthMode = 'login' | 'register';

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [major, setMajor] = useState(HUE_ED_MAJORS[2]);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await loginWithCredentials(identifier, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onLoginSuccess(res.user);
      } else {
        const res = await registerStudentAccount({
          studentId,
          fullName,
          email,
          major,
          password,
        });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onLoginSuccess(res.user);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await loginAsDemoStudent();
      onLoginSuccess(user);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemoInputs = () => {
    setMode('login');
    setIdentifier(DEMO_CREDENTIALS.studentId);
    setPassword(DEMO_CREDENTIALS.password);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <header className="bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#0369A1] text-white border-b border-blue-900/30 shadow-xs">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            ĐHSP Huế · Công cụ Sinh viên
          </span>
          <span className="hidden sm:inline text-xs text-blue-100 whitespace-nowrap">
            Trường Đại học Sư phạm, Đại học Huế
          </span>
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-blue-950 bg-white/95 hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            Vào nhanh với tài khoản mẫu
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-[1080px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-2">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-blue-700">
                Cổng tiện ích học tập cá nhân · ĐH Sư phạm Huế
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Theo dõi GPA tín chỉ và Điểm rèn luyện trong một không gian gọn nhẹ
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Đăng nhập bằng mã sinh viên hoặc tạo nhanh tài khoản cá nhân để lưu riêng bảng điểm học phần, lộ trình GPA mục tiêu và phiếu tự đánh giá rèn luyện ngay trên trình duyệt.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 divide-y divide-slate-100 shadow-2xs">
                <div className="pb-3.5 flex items-start gap-3">
                  <span className="p-2 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Máy tính GPA Tín chỉ &amp; Lộ trình mục tiêu
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Quy đổi hệ 10 sang điểm chữ và hệ 4.0, cảnh báo học vụ và tính chính xác GPA cần đạt ở các học kỳ còn lại.
                    </p>
                  </div>
                </div>
                <div className="pt-3.5 flex items-start gap-3">
                  <span className="p-2 rounded-lg bg-teal-50 text-teal-700 shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Bảng tự đánh giá Điểm rèn luyện
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Đầy đủ 5 nhóm tiêu chí chuẩn thang 100 điểm, mục điểm trừ vi phạm và xếp loại trực quan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-sky-50 to-indigo-50/70 border border-sky-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold text-sky-950">Tài khoản sinh viên dùng thử sẵn</div>
                  <div className="text-sky-900">
                    Mã SV: <span className="font-mono font-semibold">{DEMO_CREDENTIALS.studentId}</span>
                    <span aria-hidden="true"> · </span>
                    Mật khẩu: <span className="font-mono font-semibold">{DEMO_CREDENTIALS.password}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemoInputs}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Điền sẵn thông tin
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {mode === 'login' ? 'Đăng nhập sinh viên' : 'Đăng ký tài khoản mới'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {mode === 'login'
                      ? 'Nhập mã sinh viên hoặc email để tiếp tục.'
                      : 'Tạo hồ sơ lưu trữ riêng trên trình duyệt của bạn.'}
                  </p>
                </div>

                <div className="inline-flex p-1 bg-slate-100 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('login')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'login'
                        ? 'bg-blue-700 text-white shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('register')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'register'
                        ? 'bg-blue-700 text-white shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Đăng ký
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {mode === 'login' ? (
                  <label className="block">
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Mã sinh viên hoặc Email
                    </span>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="VD: 23S1010045 hoặc 23s1010045@dhsphue.edu.vn"
                      autoComplete="username"
                      className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
                    />
                  </label>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="block">
                        <span className="block text-xs font-medium text-slate-700 mb-1.5">
                          Mã sinh viên
                        </span>
                        <input
                          type="text"
                          required
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder="VD: 23S1010045"
                          className="w-full h-10 px-3 text-sm font-mono uppercase bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-xs font-medium text-slate-700 mb-1.5">
                          Họ và tên
                        </span>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="VD: Trần Thị Minh Thư"
                          className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="block">
                        <span className="block text-xs font-medium text-slate-700 mb-1.5">
                          Email sinh viên
                        </span>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="sinhvien@dhsphue.edu.vn"
                          autoComplete="email"
                          className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-xs font-medium text-slate-700 mb-1.5">
                          Khoa / Ngành
                        </span>
                        <select
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                        >
                          {HUE_ED_MAJORS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </>
                )}

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    Mật khẩu
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'login' ? 'Nhập mật khẩu' : 'Tối thiểu 6 ký tự'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className="w-full h-10 pl-3 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </label>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {mode === 'login' ? 'Đăng nhập vào công cụ' : 'Đăng ký & Bắt đầu sử dụng'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    disabled={isSubmitting}
                    className="w-full h-10 px-4 inline-flex items-center justify-center text-sm font-medium text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    Trải nghiệm ngay không cần nhập mật khẩu (Tài khoản mẫu)
                  </button>
                </div>
              </form>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
              Lưu ý: Phiên đăng nhập và dữ liệu học tập được lưu cục bộ trên trình duyệt (localStorage) để thử nghiệm nhanh, không truyền ra máy chủ bên ngoài.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>
            Công cụ hỗ trợ tính toán tham khảo dành cho sinh viên Trường Đại học Sư phạm, Đại học Huế.
          </p>
          <p className="text-slate-600">
            Kết quả chính thức căn cứ theo quy chế đào tạo và công tác sinh viên hiện hành của Nhà trường.
          </p>
        </div>
      </footer>
    </div>
  );
}
