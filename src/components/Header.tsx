import React, { useState } from 'react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onExport: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  notificationCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onExport,
  currentUser,
  onOpenAuth,
  notificationCount = 3,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header 
      id="app-header"
      className="fixed top-0 left-64 sm:left-72 right-0 h-16 bg-[#0A0A0B]/95 backdrop-blur-md z-40 flex items-center justify-between px-4 sm:px-8 shadow-[0_1px_8px_rgba(0,0,0,0.5)] border-b border-[#1E1E24]"
    >
      {/* Search Bar */}
      <div className="flex items-center bg-[#141418] border border-[#27272A] px-3.5 py-1.5 rounded-xl w-72 sm:w-80 transition-all focus-within:ring-1 focus-within:ring-[#F59E0B] focus-within:border-[#F59E0B]">
        <span className="material-symbols-outlined text-[#71717A] mr-2 text-[18px]">search</span>
        <input
          id="global-search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent border-none focus:ring-0 text-xs sm:text-sm w-full outline-none text-[#EDEDED] placeholder-[#71717A]"
          placeholder="ค้นหารายการธุรกรรม..."
          type="text"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="text-xs text-[#71717A] hover:text-[#EDEDED]"
          >
            <span className="material-symbols-outlined text-[15px]">close</span>
          </button>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Google User Status */}
        {currentUser ? (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#141418] rounded-xl border border-[#27272A] text-xs text-[#EDEDED]">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-medium truncate max-w-[150px]">{currentUser.email}</span>
          </div>
        ) : (
          <button
            id="header-google-signin-btn"
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#141418] text-[#EDEDED] rounded-xl text-xs font-semibold hover:bg-[#1E1E24] border border-[#27272A] transition-all"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span className="hidden sm:inline">เข้าสู่ระบบ Gmail</span>
            <span className="sm:hidden">เข้าสู่ระบบ</span>
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            id="notifications-toggle-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-[#A1A1AA] hover:text-[#EDEDED] transition-colors p-1.5 rounded-xl hover:bg-[#1A1A20]"
            aria-label="แจ้งเตือน"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full ring-2 ring-[#0A0A0B]"></span>
            )}
          </button>

          {showNotifications && (
            <div 
              id="notification-dropdown"
              className="absolute right-0 mt-2 w-80 bg-[#141418] rounded-2xl shadow-2xl border border-[#27272A] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#232328]">
                <h4 className="font-semibold text-xs text-[#EDEDED]">การแจ้งเตือนระบบ</h4>
                <span className="text-[11px] text-[#F59E0B] font-medium cursor-pointer hover:underline">
                  อ่านทั้งหมด
                </span>
              </div>
              <div className="divide-y divide-[#1E1E24] max-h-64 overflow-y-auto">
                <div className="py-2.5 text-xs">
                  <p className="font-medium text-[#EDEDED]">ยอดส่งมอบ อกไก่สด ครบตามเป้าหมาย</p>
                  <p className="text-[#F59E0B] text-[11px] mt-0.5">วันนี้ 16:30 น. • ตลาดไท</p>
                </div>
                <div className="py-2.5 text-xs">
                  <p className="font-medium text-[#EDEDED]">เชื่อมต่อฐานข้อมูล Firebase Firestore สำเร็จ</p>
                  <p className="text-[#A1A1AA] text-[11px] mt-0.5">สถานะ Real-time Online</p>
                </div>
                <div className="py-2.5 text-xs">
                  <p className="font-medium text-[#EDEDED]">อัตรากำไรเฉลี่ยแตะ 31.4%</p>
                  <p className="text-emerald-400 text-[11px] mt-0.5">สูงกว่าค่าเฉลี่ยไตรมาสก่อน</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Export Data Button */}
        <button
          id="header-export-btn"
          onClick={onExport}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#bd0013] text-white rounded-xl text-xs font-semibold hover:bg-[#e61d23] active:scale-[0.98] transition-all shadow-sm shadow-[#bd0013]/20"
        >
          <span className="material-symbols-outlined text-[16px]">download</span>
          <span>ส่งออกข้อมูล</span>
        </button>
      </div>
    </header>
  );
};
