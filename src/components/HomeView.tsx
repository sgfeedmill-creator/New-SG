import React, { useState } from 'react';
import type { Transaction } from '../types';
import { formatCurrency, formatThaiShortDate } from '../utils/formatters';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

interface HomeViewProps {
  transactions: Transaction[];
  onOpenAddModal: () => void;
  searchQuery: string;
}

export const HomeView: React.FC<HomeViewProps> = ({
  transactions,
  onOpenAddModal,
  searchQuery,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter transactions
  const filtered = transactions.filter((t) => {
    const matchQuery =
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.customerOrSupplier && t.customerOrSupplier.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchType = filterType === 'all' || t.type === filterType;
    return matchQuery && matchType;
  });

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) return;

    try {
      setDeletingId(id);
      await deleteDoc(doc(db, 'transactions', id));
    } catch (err) {
      console.error('Error deleting document:', err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div id="home-view-container" className="flex flex-col w-full space-y-5">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#bd0013] to-[#80000d] rounded-2xl p-5 sm:p-6 text-white shadow-lg border border-[#bd0013]/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-black/30 backdrop-blur-md rounded-lg text-xs font-semibold mb-2 border border-white/10">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
            <span>ระบบจัดการบัญชีและผลประกอบการ Num Choke</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            ยินดีต้อนรับสู่ระบบค้าส่งไก่นำโชค
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            บันทึกรายการขาย ชิ้นส่วนไก่สด และต้นทุนได้อย่างรวดเร็ว พร้อมระบบซิงก์ข้อมูลอัตโนมัติบน Firebase Firestore
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 w-full md:w-auto">
          <button
            id="home-quick-add-btn"
            onClick={onOpenAddModal}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#EDEDED] text-[#bd0013] rounded-xl font-bold text-xs hover:bg-white transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>เพิ่มรายการใหม่</span>
          </button>
        </div>
      </div>

      {/* Transaction Manager Table Section */}
      <div className="bg-[#141418] rounded-2xl p-5 shadow-sm border border-[#27272A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#EDEDED]">รายการธุรกรรมทั้งหมด</h2>
            <p className="text-xs text-[#A1A1AA]">แสดงข้อมูลตามเวลาล่าสุดจากฐานข้อมูล Firebase Firestore</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center bg-[#1A1A20] p-1 rounded-xl self-start sm:self-auto border border-[#27272A]">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'all'
                  ? 'bg-[#27272A] text-[#EDEDED] shadow-sm'
                  : 'text-[#A1A1AA] hover:text-[#EDEDED]'
              }`}
            >
              ทั้งหมด ({transactions.length})
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'income'
                  ? 'bg-[#bd0013] text-white shadow-sm'
                  : 'text-[#A1A1AA] hover:text-[#EDEDED]'
              }`}
            >
              รายรับ
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'expense'
                  ? 'bg-[#D97706] text-white shadow-sm'
                  : 'text-[#A1A1AA] hover:text-[#EDEDED]'
              }`}
            >
              รายจ่าย
            </button>
          </div>
        </div>

        {/* Table / List */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center justify-center text-[#71717A]">
            <span className="material-symbols-outlined text-4xl mb-2 text-[#71717A]">receipt_long</span>
            <p className="text-sm font-semibold text-[#EDEDED]">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
            <p className="text-xs text-[#71717A] mt-1">ลองเปลี่ยนคำค้นหา หรือกดเพิ่มรายการใหม่</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#27272A] text-xs font-semibold text-[#A1A1AA] uppercase">
                  <th className="py-2.5 px-3">วันที่</th>
                  <th className="py-2.5 px-3">ประเภท</th>
                  <th className="py-2.5 px-3">หมวดหมู่</th>
                  <th className="py-2.5 px-3">รายละเอียดรายการ</th>
                  <th className="py-2.5 px-3 text-right">น้ำหนัก (กก.)</th>
                  <th className="py-2.5 px-3 text-right">จำนวนเงิน (บาท)</th>
                  <th className="py-2.5 px-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1E24]">
                {filtered.map((t, index) => {
                  const isIncome = t.type === 'income';
                  return (
                    <tr 
                      key={t.id || index}
                      className="hover:bg-[#1A1A20] transition-colors group"
                    >
                      <td className="py-3 px-3 text-xs font-medium text-[#A1A1AA] whitespace-nowrap">
                        {formatThaiShortDate(t.date)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold ${
                            isIncome
                              ? 'bg-[#bd0013]/20 text-[#EF4444] border border-[#bd0013]/30'
                              : 'bg-[#D97706]/20 text-[#F59E0B] border border-[#D97706]/30'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px]">
                            {isIncome ? 'arrow_upward' : 'arrow_downward'}
                          </span>
                          {isIncome ? 'รายรับ' : 'รายจ่าย'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#EDEDED] whitespace-nowrap">
                        {t.category}
                      </td>
                      <td className="py-3 px-3 text-[#EDEDED]">
                        <div className="font-medium text-xs sm:text-sm">{t.title}</div>
                        {t.customerOrSupplier && (
                          <div className="text-[11px] text-[#71717A]">คู่ค้า: {t.customerOrSupplier}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-[#A1A1AA] whitespace-nowrap font-num">
                        {t.weightKg ? `${new Intl.NumberFormat('th-TH').format(t.weightKg)} กก.` : '-'}
                      </td>
                      <td className={`py-3 px-3 text-right font-bold text-xs sm:text-sm whitespace-nowrap font-num ${
                        isIncome ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                      }`}>
                        {isIncome ? '+' : '-'}{formatCurrency(t.amount)} ฿
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {t.id && (
                          <button
                            onClick={() => handleDelete(t.id)}
                            disabled={deletingId === t.id}
                            title="ลบรายการ"
                            className="p-1 text-[#71717A] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
