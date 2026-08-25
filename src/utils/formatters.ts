// Format Thai Baht currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('th-TH').format(Math.round(amount));
}

// Compact currency (e.g. 1.2M, 854K)
export function formatCompactCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${val}M`;
  }
  if (amount >= 1_000) {
    const val = (amount / 1_000).toFixed(0);
    return `${val}K`;
  }
  return formatCurrency(amount);
}

// Format Thai Month Year (e.g. "ตุลาคม 2566")
export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

export const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

export function formatThaiMonthYear(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const month = THAI_MONTHS[d.getMonth()];
  const year = d.getFullYear() + 543;
  return `${month} ${year}`;
}

export function formatThaiShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  const monthIndex = parseInt(m, 10) - 1;
  const day = parseInt(d, 10);
  return `${day} ${THAI_MONTHS_SHORT[monthIndex] || ''}`;
}

// Export to CSV helper
export function exportTransactionsToCSV(transactions: Array<{
  date: string;
  type: string;
  category: string;
  title: string;
  amount: number;
  weightKg?: number;
  customerOrSupplier?: string;
}>) {
  const headers = ['วันที่ (Date)', 'ประเภท (Type)', 'หมวดหมู่ (Category)', 'รายการ (Title)', 'น้ำหนัก กก. (Weight)', 'จำนวนเงิน บาท (Amount)', 'คู่ค้า/ลูกค้า (Customer/Supplier)'];
  const rows = transactions.map(t => [
    t.date,
    t.type === 'income' ? 'รายรับ' : 'รายจ่าย',
    `"${t.category || ''}"`,
    `"${(t.title || '').replace(/"/g, '""')}"`,
    t.weightKg || '-',
    t.amount,
    `"${(t.customerOrSupplier || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `รายงานผลประกอบการ_NumChoke_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
