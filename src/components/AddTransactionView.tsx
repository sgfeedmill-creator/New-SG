import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Transaction, TransactionType, ProductCategory } from '../types';
import type { User } from 'firebase/auth';

interface AddTransactionViewProps {
  currentUser: User | null;
  onSuccessNavigate?: () => void;
}

export const AddTransactionView: React.FC<AddTransactionViewProps> = ({
  currentUser,
  onSuccessNavigate,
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
  const [successNotice, setSuccessNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

      setSuccessNotice(true);
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#bd0013', '#fdc003', '#785900', '#22c55e'],
        });
      } catch {
        // Safe fallback
      }

      // Reset form
      setTitle('');
      setWeightKg('');
      setPricePerKg('');
      setAmount('');
      setCustomerOrSupplier('');
      setNotes('');

      setTimeout(() => {
        setSuccessNotice(false);
      }, 4000);
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Error adding document:', error);
      setErrorMsg(`เกิดข้อผิดพลาด: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="add-transaction-view" className="max-w-3xl mx-auto w-full space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#EDEDED]">บันทึกรายการค้าส่งและต้นทุน</h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            เพิ่มข้อมูลบัญชีเพื่ออัปเดตรายงานสรุปผลประกอบการแบบเรียลไทม์ (Firebase Firestore)
          </p>
        </div>
      </div>

      {successNotice && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
            <div>
              <p className="font-semibold text-xs sm:text-sm">บันทึกข้อมูลลง Firebase Firestore เรียบร้อยแล้ว!</p>
              <p className="text-[11px] text-emerald-400/80">รายงานสรุปผลประกอบการได้รับการอัปเดตทันที</p>
            </div>
          </div>
          {onSuccessNavigate && (
            <button
              onClick={onSuccessNavigate}
              className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              ดูรายงานสรุป
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-950/40 text-red-300 rounded-xl text-xs flex items-center gap-2 border border-red-800/60">
          <span className="material-symbols-outlined text-[18px] text-red-400">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-[#141418] rounded-2xl p-5 sm:p-6 shadow-sm border border-[#27272A] space-y-5">
        {/* Transaction Type Choice */}
        <div>
          <label className="block text-xs font-bold text-[#A1A1AA] mb-2 uppercase tracking-wider">
            1. เลือกประเภทธุรกรรม *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('อกไก่ (Breast)');
              }}
              className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                type === 'income'
                  ? 'border-[#bd0013] bg-[#bd0013]/15 text-white font-bold shadow-sm'
                  : 'border-[#27272A] bg-[#1A1A20] text-[#A1A1AA] hover:border-[#3F3F46]'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                type === 'income' ? 'bg-[#bd0013] text-white' : 'bg-[#27272A] text-[#A1A1AA]'
              }`}>
                <span className="material-symbols-outlined text-[20px]">trending_up</span>
              </div>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-bold text-[#EDEDED]">รายรับ (ยอดขาย)</div>
                <div className="text-[11px] text-[#A1A1AA] font-normal">ขายส่งชิ้นส่วนไก่สด / ผลิตภัณฑ์</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('ต้นทุนวัตถุดิบ (Raw Material Cost)');
              }}
              className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                type === 'expense'
                  ? 'border-[#D97706] bg-[#D97706]/15 text-white font-bold shadow-sm'
                  : 'border-[#27272A] bg-[#1A1A20] text-[#A1A1AA] hover:border-[#3F3F46]'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                type === 'expense' ? 'bg-[#D97706] text-white' : 'bg-[#27272A] text-[#A1A1AA]'
              }`}>
                <span className="material-symbols-outlined text-[20px]">trending_down</span>
              </div>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-bold text-[#EDEDED]">รายจ่าย (ต้นทุน)</div>
                <div className="text-[11px] text-[#A1A1AA] font-normal">วัตถุดิบ / ค่าแรง / ขนส่ง / ค่าใช้จ่าย</div>
              </div>
            </button>
          </div>
        </div>

        {/* Category & Presets */}
        <div>
          <label className="block text-xs font-bold text-[#A1A1AA] mb-2 uppercase tracking-wider">
            2. หมวดหมู่สินค้าหรือค่าใช้จ่าย *
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {type === 'income' ? (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('อกไก่ (Breast)', 'ส่งมอบอกไก่สด เกรด A', 88)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#bd0013]/20 text-[#EF4444] border border-[#bd0013]/30 hover:bg-[#bd0013]/30 font-semibold transition-all"
                >
                  🍗 อกไก่ (Breast)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('น่องไก่ (Drumstick)', 'ขายส่งน่องไก่ติดสะโพก', 82)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#D97706]/20 text-[#F59E0B] border border-[#D97706]/30 hover:bg-[#D97706]/30 font-semibold transition-all"
                >
                  🍗 น่องไก่ (Drumstick)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('ปีกไก่ (Wing)', 'ส่งมอบปีกไก่เต็ม/ปีกบน', 86)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#EAB308]/20 text-[#FACC15] border border-[#EAB308]/30 hover:bg-[#EAB308]/30 font-semibold transition-all"
                >
                  🍗 ปีกไก่ (Wing)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('อื่นๆ (Others)', 'ขายเครื่องในและโครงไก่สด', 45)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46] hover:bg-[#3F3F46] font-semibold transition-all"
                >
                  📦 อื่นๆ (Others)
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('ต้นทุนวัตถุดิบ (Raw Material Cost)', 'ซื้อไก่เป็นหน้าฟาร์ม')}
                  className="px-2.5 py-1 text-xs rounded-lg bg-red-950/40 text-red-400 border border-red-800/40 font-semibold"
                >
                  🌽 ต้นทุนวัตถุดิบ
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('ค่าแรงพนักงาน (Labor Cost)', 'ค่าแรงพนักงานเชือดและตัดแต่ง')}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#27272A] text-[#EDEDED] border border-[#3F3F46] font-semibold"
                >
                  👥 ค่าแรงพนักงาน
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('ค่าขนส่งและโลจิสติกส์ (Logistics)', 'ค่าน้ำมันรถห้องเย็นขนส่ง')}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#27272A] text-[#EDEDED] border border-[#3F3F46] font-semibold"
                >
                  🚛 ค่าขนส่ง
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('ค่าบรรจุภัณฑ์ (Packaging)', 'กล่องโฟมและถุงสูญญากาศ')}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[#27272A] text-[#EDEDED] border border-[#3F3F46] font-semibold"
                >
                  📦 ค่าบรรจุภัณฑ์
                </button>
              </>
            )}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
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
          <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase tracking-wider">
            3. รายละเอียดรายการ *
          </label>
          <input
            type="text"
            required
            placeholder={type === 'income' ? 'เช่น ส่งมอบอกไก่สด ตลาดไท ล็อตใหญ่' : 'เช่น สั่งซื้อไก่เป็นหน้าฟาร์ม หรือ ค่าไฟห้องเย็น'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
          />
        </div>

        {/* Weight & Price per Kg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              น้ำหนักรวม (กก. / kg)
            </label>
            <input
              type="number"
              step="any"
              placeholder="เช่น 2,500"
              value={weightKg}
              onChange={(e) => handleWeightChange(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              ราคาต่อหน่วย (บาท / กก.)
            </label>
            <input
              type="number"
              step="any"
              placeholder="เช่น 86"
              value={pricePerKg}
              onChange={(e) => handlePriceChange(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
            />
          </div>
        </div>

        {/* Total Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              จำนวนเงินรวม (บาท) *
            </label>
            <div className="relative">
              <input
                type="number"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl pl-3.5 pr-12 py-2.5 text-base font-bold text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none font-num"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#A1A1AA]">
                บาท
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              วันที่ทำรายการ *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
            />
          </div>
        </div>

        {/* Customer / Supplier & Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              ชื่อลูกค้า / คู่ค้า หรือ ผู้ติดต่อ
            </label>
            <input
              type="text"
              placeholder="เช่น ตลาดไท / หจก. นำเจริญ / CPK ฟาร์ม"
              value={customerOrSupplier}
              onChange={(e) => setCustomerOrSupplier(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1A1AA] mb-1.5 uppercase">
              หมายเหตุเพิ่มเติม
            </label>
            <input
              type="text"
              placeholder="เช่น ส่งมอบรอบเช้า เกรดตัดแต่งพิเศษ"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#1A1A20] border border-[#27272A] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#EDEDED] placeholder-[#71717A] focus:ring-1 focus:ring-[#F59E0B] focus:border-[#F59E0B] outline-none"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-3 border-t border-[#27272A]">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 rounded-xl text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
              type === 'income'
                ? 'bg-[#bd0013] hover:bg-[#d40015] shadow-[#bd0013]/25'
                : 'bg-[#92400E] hover:bg-[#B45309] shadow-[#92400E]/25'
            } active:scale-[0.99] disabled:opacity-60`}
          >
            {isSubmitting ? (
              <span>กำลังบันทึกลง Firebase Firestore...</span>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                <span>บันทึกข้อมูลเข้าสู่ระบบ Firebase Firestore</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
