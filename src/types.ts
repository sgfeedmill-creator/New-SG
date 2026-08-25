export type TransactionType = 'income' | 'expense';

export type ProductCategory = 
  | 'อกไก่ (Breast)'
  | 'น่องไก่ (Drumstick)'
  | 'ปีกไก่ (Wing)'
  | 'สันใน (Tenderloin)'
  | 'โครงไก่ / ซี่โครง (Carcass)'
  | 'เครื่องใน (Giblets)'
  | 'ต้นทุนวัตถุดิบ (Raw Material Cost)'
  | 'ค่าแรงพนักงาน (Labor Cost)'
  | 'ค่าขนส่งและโลจิสติกส์ (Logistics)'
  | 'ค่าบรรจุภัณฑ์ (Packaging)'
  | 'สาธารณูปโภคและอื่นๆ (Utilities & Others)'
  | 'อื่นๆ (Others)';

export interface Transaction {
  id?: string;
  type: TransactionType;
  category: ProductCategory | string;
  title: string;
  amount: number;
  weightKg?: number;
  pricePerKg?: number;
  customerOrSupplier?: string;
  date: string; // YYYY-MM-DD
  createdAt?: number;
  notes?: string;
  createdBy?: string;
  creatorEmail?: string;
}

export interface MonthSummary {
  monthKey: string; // e.g. "2023-10"
  monthDisplayThai: string; // e.g. "ตุลาคม 2566"
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  profitMarginPercent: number;
  targetPercent: number;
  revenueGrowthPercent: number;
  expenseChangePercent: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: 'admin' | 'staff';
  roleTitleThai: string;
}
