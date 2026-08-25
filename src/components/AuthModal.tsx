import React, { useState } from 'react';
import { signInWithGoogle } from '../firebase';
import type { User } from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const { user, error } = await signInWithGoogle();
      if (user) {
        onSuccess(user);
        onClose();
      } else if (error) {
        setErrorMsg(`เข้าสู่ระบบไม่สำเร็จ: ${error}`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div 
        id="auth-modal-card"
        className="bg-[#141418] rounded-2xl w-full max-w-md shadow-2xl border border-[#27272A] p-6 text-center"
      >
        <div className="w-14 h-14 bg-[#bd0013] text-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md">
          <span className="material-symbols-outlined text-[28px]">account_balance_wallet</span>
        </div>

        <h3 className="text-lg font-bold text-[#EDEDED]">เข้าสู่ระบบ Num Choke</h3>
        <p className="text-xs text-[#A1A1AA] mt-1 mb-5">
          เข้าสู่ระบบด้วย Google Account (Gmail) เพื่อซิงก์ข้อมูลกับเซิร์ฟเวอร์ Pimnipa-Server
        </p>

        {errorMsg && (
          <div className="mb-4 p-2.5 bg-red-950/40 border border-red-800/60 text-red-300 rounded-xl text-xs flex items-center gap-2 text-left">
            <span className="material-symbols-outlined text-[16px] shrink-0 text-red-400">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          id="google-login-btn"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[#1A1A20] hover:bg-[#27272A] border border-[#27272A] rounded-xl text-xs sm:text-sm font-semibold text-[#EDEDED] flex items-center justify-center gap-2.5 shadow-sm hover:shadow transition-all disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google (Gmail)'}</span>
        </button>

        <div className="mt-4 pt-3.5 border-t border-[#27272A] flex justify-center">
          <button
            onClick={onClose}
            className="text-xs text-[#A1A1AA] hover:text-[#EDEDED] font-medium transition-colors"
          >
            ดำเนินการต่อในโหมดผู้ดูแลระบบ (Guest Mode)
          </button>
        </div>
      </div>
    </div>
  );
};
