import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Transaction, TransactionType, ProductCategory } from '../types';
import type { User } from 'firebase/auth';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSuccess?: () => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSuccess,
}) => {
  const [type, setType] = useState<TransactionType>('income');
  const [category, setCategory] = useState<ProductCategory>('อกไก่ (Breast)');
  const [title, setTitle] = useState('');
  const [weightKg, setWeightKg] = useState<string>('');
  const [pricePerKg, setPricePerKg] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [customerOrSupplier, setCustomerOrSupplier] = useState('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const incomeCategories: ProductCategory[] = [
    'อกไก่ (Breast)',
    'น่องไก่ (Drumstick)',
    'ปีกไก่ (Wing)',
    'สันใน (Tenderloin)',
    'โครงไก่ / ซี่โครง (Carcass)',
    'เครื่องใน (Giblets)',
    'อื่นๆ (Others)',
  ];

  const expenseCategories: ProductCategory[] = [
    'ต้นทุนวัตถุดิบ (Raw Material Cost)',
    'ค่าแรงพนักงาน (Labor Cost)',
    'ค่าขนส่งและโลจิสติกส์ (Logistics)',
    'ค่าบรรจุภัณฑ์ (Packaging)',
    'สาธารณูปโภคและอื่นๆ (Utilities & Others)',
    'อื่นๆ (Others)',
  ];

  // Auto calculate total amount when weight and unit price are entered
  const handleWeightChange = (val: string) => {
    setWeightKg(val);
    const w = parseFloat(val);
    const p = parseFloat(pricePerKg);
    if (!isNaN(w) && !isNaN(p) && w > 0 && p > 0) {
      setAmount((w * p).toFixed(0));
    }
  };

  const handlePriceChange = (val: string) => {
    setPricePerKg(val);
    const w = parseFloat(weightKg);
    const p = parseFloat(val);
    if (!isNaN(w) && !isNaN(p) && w > 0 && p > 0) {
      setAmount((w * p).toFixed(0));
    }
  };

  const handleQuickPreset = (cat: ProductCategory, defaultTitle: string, defaultPrice?: number) => {
    setCategory(cat);
    if (!title) setTitle(defaultTitle);
    if (defaultPrice && !pricePerKg) {
      setPricePerKg(defaultPrice.toString());
      if (weightKg) {
        setAmount((parseFloat(weightKg) * defaultPrice).toFixed(0));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = parseFloat(amount);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      setErrorMsg('กรุณาระบุจำนวนเงินให้ถูกต้อง');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('กรุณาระบุชื่อรายการ');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload: Omit<Transaction, 'id'> = {
        type,
        category,
        title: title.trim(),
        amount: finalAmount,
        weightKg: weightKg ? parseFloat(weightKg) : undefined,
        pricePerKg: pricePerKg ? parseFloat(pricePerKg) : undefined,
        customerOrSupplier: customerOrSupplier.trim() || undefined,
        date,
        createdAt: Date.now(),
        notes: notes.trim() || undefined,
        createdBy: currentUser?.displayName || 'ผู้ดูแลระบบ',
        creatorEmail: currentUser?.email || 'admin@pimnipa-server.local',
      };

      const colRef = collection(db, 'transactions');
      await addDoc(colRef, payload);

      // Trigger Confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#bd0013', '#fdc003', '#785900', '#22c55e'],
        });
      } catch {
        // Safe fallback
      }

      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Error saving transaction to Firestore:', error);
      setErrorMsg(`เกิดข้อผิดพลาดในการบันทึก: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="add-transaction-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div 
        id="add-transaction-modal-card"
        className="bg-[#141418] rounded-2xl w-full max-w-lg shadow-2xl border border-[#27272A] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#101014] border-b border-[#232328] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#bd0013] text-white flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#EDEDED]">บันทึกรายการบัญชีใหม่</h2>
              <p className="text-[11px] text-[#A1A1AA]">บันทึกข้อมูลเข้าสู่ระบบ Firebase Firestore</p>
            </div>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-[#1E1E24] flex items-center justify-center text-[#A1A1AA] hover:text-[#EDEDED] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5">
          {errorMsg && (
            <div className="p-2.5 bg-red-950/40 border border-red-800/60 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-red-400">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Type Toggle: Income vs Expense */}
          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1 uppercase">
              ประเภทรายการ *
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-[#1A1A20] p-1 rounded-xl border border-[#27272A]">
              <button
                type="button"
                id="select-type-income"
                onClick={() => {
                  setType('income');
                  setCategory('อกไก่ (Breast)');
                }}
                className={`py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  type === 'income'
                    ? 'bg-[#bd0013] text-white shadow-sm'
                    : 'text-[#A1A1AA] hover:text-[#EDEDED]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
                <span>รายรับ (ยอดขาย)</span>
              </button>
              <button
                type="button"
                id="select-type-expense"
                onClick={() => {
                  setType('expense');
                  setCategory('ต้นทุนวัตถุดิบ (Raw Material Cost)');
                }}
                className={`py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  type === 'expense'
                    ? 'bg-[#D97706] text-white shadow-sm'
                    : 'text-[#A1A1AA] hover:text-[#EDEDED]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">trending_down</span>
                <span>รายจ่าย (ต้นทุน)</span>
              </button>
            </div>
          </div>

          {/* Category Quick Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1 uppercase">
              หมวดหมู่สินค้า / ประเภทค่าใช้จ่าย *
            </label>
            <div className="flex flex-wrap gap-1 mb-2">
              {type === 'income' ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('อกไก่ (Breast)', 'ขายส่งอกไก่สด', 88)}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#bd0013]/20 text-[#EF4444] border border-[#bd0013]/30 hover:bg-[#bd0013]/30 font-medium transition-all"
                  >
                    + อกไก่
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('น่องไก่ (Drumstick)', 'ขายส่งน่องติดสะโพก', 82)}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#D97706]/20 text-[#F59E0B] border border-[#D97706]/30 hover:bg-[#D97706]/30 font-medium transition-all"
                  >
                    + น่องไก่
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('ปีกไก่ (Wing)', 'ขายส่งปีกไก่เต็ม', 86)}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#EAB308]/20 text-[#FACC15] border border-[#EAB308]/30 hover:bg-[#EAB308]/30 font-medium transition-all"
                  >
                    + ปีกไก่
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('อื่นๆ (Others)', 'ขายเครื่องในและโครงไก่', 45)}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46] hover:bg-[#3F3F46] font-medium transition-all"
                  >
                    + อื่นๆ
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('ต้นทุนวัตถุดิบ (Raw Material Cost)', 'ซื้อไก่เป็นหน้าฟาร์ม')}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-red-950/40 text-red-400 border border-red-800/40 font-medium"
                  >
                    + วัตถุดิบ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('ค่าแรงพนักงาน (Labor Cost)', 'ค่าแรงพนักงานกะพิเศษ')}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#27272A] text-[#EDEDED] border border-[#3F3F46] font-medium"
                  >
                    + ค่าแรง
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset('ค่าขนส่งและโลจิสติกส์ (Logistics)', 'ค่าน้ำมันรถห้องเย็น')}
                    className="px-2 py-0.5 text-[11px] rounded-lg bg-[#27272A] text-[#EDEDED] border border-[#3F3F46] font-medium"
                  >
                    + ขนส่ง
                  </button>
                </>
              )}
            </div>

            <select
              id="transaction-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
            >
              {(type === 'income' ? incomeCategories : expenseCategories).map((cat) => (
                <option key={cat} value={cat} className="bg-[#141418] text-[#EDEDED]">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
              ชื่อรายการ / รายละเอียด *
            </label>
            <input
              id="transaction-title-input"
              type="text"
              required
              placeholder={type === 'income' ? 'เช่น ส่งมอบอกไก่สด ตลาดไท ล็อตใหญ่' : 'เช่น สั่งซื้อไก่เป็นหน้าฟาร์ม หรือ ค่าบรรจุภัณฑ์'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
            />
          </div>

          {/* Weight & Price per Kg (Optional for Wholesale) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                น้ำหนัก (กก. / kg)
              </label>
              <input
                id="transaction-weight-input"
                type="number"
                step="any"
                placeholder="เช่น 2,000"
                value={weightKg}
                onChange={(e) => handleWeightChange(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                ราคาต่อหน่วย (บาท/กก.)
              </label>
              <input
                id="transaction-price-input"
                type="number"
                step="any"
                placeholder="เช่น 85"
                value={pricePerKg}
                onChange={(e) => handlePriceChange(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
              />
            </div>
          </div>

          {/* Amount (Total Baht) */}
          <div>
            <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
              จำนวนเงินรวม (บาท) *
            </label>
            <div className="relative">
              <input
                id="transaction-amount-input"
                type="number"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl pl-3 pr-12 py-2 text-sm font-bold text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#A1A1AA]">
                บาท
              </span>
            </div>
          </div>

          {/* Customer / Supplier & Date */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                ลูกค้า / คู่ค้า
              </label>
              <input
                id="transaction-partner-input"
                type="text"
                placeholder="เช่น หจก. ศิริวัฒนา"
                value={customerOrSupplier}
                onChange={(e) => setCustomerOrSupplier(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                วันที่ทำรายการ *
              </label>
              <input
                id="transaction-date-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#EDEDED] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              id="submit-transaction-btn"
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5 ${
                type === 'income'
                  ? 'bg-[#bd0013] hover:bg-[#d40015] shadow-[#bd0013]/30'
                  : 'bg-[#92400E] hover:bg-[#B45309] shadow-[#92400E]/30'
              } disabled:opacity-60 active:scale-[0.99]`}
            >
              {isSubmitting ? (
                <span>กำลังบันทึกลง Firebase...</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                  <span>บันทึกลง Firebase Firestore</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
