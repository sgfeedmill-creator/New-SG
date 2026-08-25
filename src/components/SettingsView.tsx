import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { seedInitialDataIfEmpty } from '../firebase';
import { exportTransactionsToCSV } from '../utils/formatters';
import type { Transaction } from '../types';

interface SettingsViewProps {
  currentUser: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  transactions: Transaction[];
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onOpenAuth,
  onLogout,
  transactions,
}) => {
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);

  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuDv5tV_Vzqy1p2FKheU76g35bgR-QfeQa5mtY3ipvPhRP3U7EHOGs_h2AAOVhlpiRkEbd7mFqI_KYmCkd9SCPDhZ67oJhImtGPcyRoAF15TwtNMhuKVW1gvRFP9PkL6A_OFsIzwkMEw--CKkhc85dLZ6C7-wJmUMDEPCavQstOfGe2LQU8irJs26EHOnNvUyhcENnmJNwINMkFLst0vM1UeAHIx4pXCZOw8XtMJVvkPBPCQT3ZSIbXu";

  const handleSeedData = async () => {
    setSeeding(true);
    setSeedNotice(null);
    try {
      const seeded = await seedInitialDataIfEmpty();
      if (seeded) {
        setSeedNotice('โหลดข้อมูลตัวอย่างเริ่มต้นลง Firebase สำเร็จแล้ว');
      } else {
        setSeedNotice('มีข้อมูลในฐานข้อมูลอยู่แล้ว ไม่จำเป็นต้องนำเข้าซ้ำ');
      }
    } catch {
      setSeedNotice('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setSeeding(false);
      setTimeout(() => setSeedNotice(null), 4000);
    }
  };

  return (
    <div id="settings-view" className="max-w-3xl mx-auto w-full space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#EDEDED]">ตั้งค่าระบบและบัญชีผู้ใช้</h1>
        <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
          การจัดการระบบเข้าสู่ระบบด้วย Google (Gmail) และการเชื่อมต่อฐานข้อมูล Firebase Firestore
        </p>
      </div>

      {seedNotice && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-xl text-xs sm:text-sm flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-400 text-[18px]">info</span>
          <span>{seedNotice}</span>
        </div>
      )}

      {/* Google Account Card */}
      <div className="bg-[#141418] rounded-2xl p-5 sm:p-6 shadow-sm border border-[#27272A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#232328]">
          <div className="flex items-center gap-3.5">
            <img
              referrerPolicy="no-referrer"
              src={currentUser?.photoURL || defaultAvatar}
              alt="Profile"
              className="w-14 h-14 rounded-xl object-cover ring-2 ring-[#bd0013]/40 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#EDEDED]">
                  {currentUser?.displayName || 'ผู้ดูแลระบบ (Admin)'}
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#bd0013]/20 text-[#EF4444] border border-[#bd0013]/30 uppercase tracking-wider">
                  ADMINISTRATOR
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                {currentUser?.email ? currentUser.email : 'ยังไม่ได้เชื่อมต่อ Google Account'}
              </p>
            </div>
          </div>

          {currentUser ? (
            <button
              id="settings-logout-btn"
              onClick={onLogout}
              className="px-3.5 py-1.5 bg-red-950/40 border border-red-800/60 text-red-300 rounded-xl text-xs font-bold hover:bg-red-900/50 transition-colors self-start sm:self-center"
            >
              ออกจากระบบ
            </button>
          ) : (
            <button
              id="settings-login-btn"
              onClick={onOpenAuth}
              className="px-4 py-2 bg-[#bd0013] text-white rounded-xl text-xs font-bold hover:bg-[#d40015] transition-all shadow-sm flex items-center gap-2 self-start sm:self-center"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#ffffff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#ffffff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              </svg>
              <span>เข้าสู่ระบบ Gmail</span>
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2.5 text-xs sm:text-sm">
          <div className="flex justify-between py-1.5 border-b border-[#232328]">
            <span className="text-[#A1A1AA]">สถานะการเข้าสู่ระบบ:</span>
            <span className={`font-semibold ${currentUser ? 'text-emerald-400' : 'text-[#F59E0B]'}`}>
              {currentUser ? '✓ เชื่อมต่อแล้ว (Signed In)' : 'โหมดสาธิต (Guest / Demo)'}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#232328]">
            <span className="text-[#A1A1AA]">อีเมลที่ใช้งาน (Email):</span>
            <span className="font-semibold text-[#EDEDED]">{currentUser?.email || 'sgfeedmill@gmail.com (พร้อมเชื่อมต่อ)'}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#A1A1AA]">สิทธิ์การเข้าถึง (Role):</span>
            <span className="font-semibold text-[#EDEDED]">ผู้จัดการและผู้ดูแลระบบเต็มรูปแบบ</span>
          </div>
        </div>
      </div>

      {/* Firebase & Server Configuration */}
      <div className="bg-[#141418] rounded-2xl p-5 sm:p-6 shadow-sm border border-[#27272A] space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-[#EDEDED] flex items-center gap-2">
          <span className="material-symbols-outlined text-[#F59E0B] text-[20px]">cloud_done</span>
          <span>สถานะการเชื่อมต่อ Firebase Cloud Server</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 bg-[#1A1A20] rounded-xl border border-[#27272A]">
            <span className="text-[11px] text-[#A1A1AA] uppercase font-bold">ชื่อเซิร์ฟเวอร์ / โปรเจกต์</span>
            <p className="text-sm font-bold text-[#EDEDED] mt-1">Pimnipa-Server</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">famous-bond-1z2vd (Firebase Firestore)</p>
          </div>

          <div className="p-3.5 bg-[#1A1A20] rounded-xl border border-[#27272A]">
            <span className="text-[11px] text-[#A1A1AA] uppercase font-bold">ฐานข้อมูล Database ID</span>
            <p className="text-sm font-bold text-emerald-400 mt-1">ai-studio-639f1b45...</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">Real-time Cloud Database พร้อมใช้งาน</p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2.5">
          <button
            onClick={handleSeedData}
            disabled={seeding}
            className="px-4 py-2 bg-[#1A1A20] hover:bg-[#27272A] text-[#EDEDED] rounded-xl text-xs font-bold transition-colors flex items-center gap-2 border border-[#27272A]"
          >
            <span className="material-symbols-outlined text-[16px]">sync</span>
            <span>{seeding ? 'กำลังนำเข้า...' : 'เติมข้อมูลตัวอย่างเริ่มต้น (Initial Seed)'}</span>
          </button>

          <button
            onClick={() => exportTransactionsToCSV(transactions)}
            className="px-4 py-2 bg-[#bd0013] text-white rounded-xl text-xs font-bold hover:bg-[#d40015] transition-all flex items-center gap-2 shadow-sm shadow-[#bd0013]/30"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>ส่งออกข้อมูลทั้งหมด (CSV)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
