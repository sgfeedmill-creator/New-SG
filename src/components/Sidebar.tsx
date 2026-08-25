import React from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onLogout,
}) => {
  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuDv5tV_Vzqy1p2FKheU76g35bgR-QfeQa5mtY3ipvPhRP3U7EHOGs_h2AAOVhlpiRkEbd7mFqI_KYmCkd9SCPDhZ67oJhImtGPcyRoAF15TwtNMhuKVW1gvRFP9PkL6A_OFsIzwkMEw--CKkhc85dLZ6C7-wJmUMDEPCavQstOfGe2LQU8irJs26EHOnNvUyhcENnmJNwINMkFLst0vM1UeAHIx4pXCZOw8XtMJVvkPBPCQT3ZSIbXu";

  return (
    <aside 
      id="app-sidebar"
      className="fixed left-0 top-0 h-full w-64 sm:w-72 bg-[#0E0E11] z-50 flex flex-col shadow-[2px_0_12px_rgba(0,0,0,0.5)] border-r border-[#1E1E24]"
    >
      {/* Brand Header */}
      <div className="px-5 py-6 flex items-center gap-3 border-b border-[#1A1A20]">
        <div className="w-9 h-9 bg-[#bd0013] rounded-lg flex items-center justify-center text-white shadow-sm shrink-0">
          <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="font-bold text-[20px] text-white tracking-tight leading-tight">Num Choke</span>
          <span className="text-[11px] text-[#F59E0B] font-medium tracking-wide">ค้าส่งไก่สดครบวงจร</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <button
          id="nav-home-btn"
          onClick={() => setActiveTab('home')}
          className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-medium ${
            activeTab === 'home'
              ? 'bg-[#F59E0B] text-[#0A0A0B] font-bold shadow-sm'
              : 'text-[#9CA3AF] hover:bg-[#1A1A20] hover:text-[#EDEDED]'
          }`}
        >
          <span className="material-symbols-outlined mr-3 text-[20px]">home</span>
          <span>หน้าหลัก</span>
        </button>

        <button
          id="nav-add-btn"
          onClick={() => setActiveTab('add-transaction')}
          className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-medium ${
            activeTab === 'add-transaction'
              ? 'bg-[#F59E0B] text-[#0A0A0B] font-bold shadow-sm'
              : 'text-[#9CA3AF] hover:bg-[#1A1A20] hover:text-[#EDEDED]'
          }`}
        >
          <span className="material-symbols-outlined mr-3 text-[20px]">add_circle</span>
          <span>เพิ่มรายการ</span>
        </button>

        <button
          id="nav-summary-btn"
          onClick={() => setActiveTab('summary')}
          className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-medium ${
            activeTab === 'summary'
              ? 'bg-[#F59E0B] text-[#0A0A0B] font-bold shadow-sm'
              : 'text-[#9CA3AF] hover:bg-[#1A1A20] hover:text-[#EDEDED]'
          }`}
        >
          <span className="material-symbols-outlined mr-3 text-[20px]">analytics</span>
          <span>รายงานสรุป</span>
        </button>

        <button
          id="nav-settings-btn"
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all text-xs sm:text-sm font-medium ${
            activeTab === 'settings'
              ? 'bg-[#F59E0B] text-[#0A0A0B] font-bold shadow-sm'
              : 'text-[#9CA3AF] hover:bg-[#1A1A20] hover:text-[#EDEDED]'
          }`}
        >
          <span className="material-symbols-outlined mr-3 text-[20px]">settings</span>
          <span>ตั้งค่า</span>
        </button>
      </nav>

      {/* Cloud & Firebase Sync status indicator */}
      <div className="px-3.5 py-2 mx-3 mb-2 bg-[#141418] rounded-xl border border-[#23232A] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] font-medium text-[#9CA3AF]">Firebase Cloud</span>
        </div>
        <span className="text-[10px] bg-emerald-950/80 text-emerald-400 border border-emerald-800/40 font-semibold px-2 py-0.5 rounded-full">
          Online
        </span>
      </div>

      {/* User Profile Bar */}
      <div className="p-3 bg-[#141418] mx-3 mb-4 rounded-xl flex items-center justify-between border border-[#23232A]">
        <div 
          onClick={onOpenAuth}
          className="flex items-center gap-2.5 cursor-pointer overflow-hidden flex-1 group"
        >
          <img
            referrerPolicy="no-referrer"
            alt="Profile Avatar"
            className="w-8 h-8 rounded-full object-cover shadow-sm ring-1 ring-white/10 group-hover:ring-[#F59E0B] transition-all"
            src={currentUser?.photoURL || defaultAvatar}
          />
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-[#EDEDED] truncate">
              {currentUser?.displayName || 'ผู้ดูแลระบบ'}
            </p>
            <p className="text-[10px] text-[#71717A] uppercase tracking-wider truncate">
              {currentUser?.email ? currentUser.email : 'ADMINISTRATOR'}
            </p>
          </div>
        </div>

        {currentUser ? (
          <button 
            id="sidebar-logout-btn"
            onClick={onLogout}
            title="ออกจากระบบ"
            className="p-1.5 text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#1E1E24] rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        ) : (
          <button 
            id="sidebar-login-btn"
            onClick={onOpenAuth}
            title="เข้าสู่ระบบ Gmail"
            className="p-1.5 text-[#F59E0B] hover:bg-[#1E1E24] rounded-lg transition-colors font-medium text-xs flex items-center"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
          </button>
        )}
      </div>
    </aside>
  );
};
