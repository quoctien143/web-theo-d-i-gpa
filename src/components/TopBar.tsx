import { ActiveTab } from '../types';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenScaleEditor: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  onOpenScaleEditor,
  onLogout,
}: TopBarProps) {
  return (
    <header className="bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#0369A1] text-white border-b border-blue-900/30 shadow-xs">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('gpa');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
        >
          ĐHSP Huế · Công cụ Sinh viên
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectTab('gpa')}
            className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              activeTab === 'gpa'
                ? 'border-amber-300 text-white font-semibold'
                : 'border-transparent text-blue-100 hover:text-white'
            }`}
          >
            Tính GPA Tín chỉ
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('conduct')}
            className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              activeTab === 'conduct'
                ? 'border-amber-300 text-white font-semibold'
                : 'border-transparent text-blue-100 hover:text-white'
            }`}
          >
            Tính Điểm rèn luyện
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('gpa');
              onOpenScaleEditor();
            }}
            className="py-2 border-b-2 border-transparent text-blue-100 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            Thang quy đổi
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-blue-950 bg-white/95 hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </header>
  );
}
