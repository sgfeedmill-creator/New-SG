import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  type User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot, 
  deleteDoc, 
  updateDoc,
  where,
  type Firestore
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { Transaction } from './types';

// Initialize Firebase App safely
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firestore with configured databaseId
const databaseId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
export const db: Firestore = databaseId && databaseId !== '(default)'
  ? getFirestore(app, databaseId)
  : getFirestore(app);

// Authentication Helpers
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, error: null };
  } catch (err: unknown) {
    const error = err as Error;
    console.error('Google Sign-In Error:', error);
    return { user: null, error: error.message };
  }
}

export async function logOut() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (err: unknown) {
    const error = err as Error;
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
}

// Initial Sample Data matching the exact UI Screenshot & HTML
export const INITIAL_TRANSACTIONS: Omit<Transaction, 'id'>[] = [
  // 20 Oct 2023
  {
    type: 'income',
    category: 'อกไก่ (Breast)',
    title: 'ส่งมอบอกไก่สด ตลาดไท ล็อตใหญ่',
    amount: 185000,
    weightKg: 2150,
    pricePerKg: 86,
    customerOrSupplier: 'หจก. ศิริวัฒนา ซัพพลาย',
    date: '2023-10-20',
    createdAt: new Date('2023-10-20T08:30:00').getTime(),
    notes: 'ส่งมอบครบถ้วน คุณภาพเกรด A'
  },
  {
    type: 'expense',
    category: 'ต้นทุนวัตถุดิบ (Raw Material Cost)',
    title: 'สั่งซื้อไก่เป็นหน้าฟาร์ม ฟาร์มชัยนาท',
    amount: 120000,
    weightKg: 2800,
    customerOrSupplier: 'ซีพีเค ชัยนาท ฟาร์ม',
    date: '2023-10-20',
    createdAt: new Date('2023-10-20T14:00:00').getTime()
  },
  // 21 Oct 2023
  {
    type: 'income',
    category: 'น่องไก่ (Drumstick)',
    title: 'ขายส่งน่องไก่สด ร้านอาหารและภัตตาคาร',
    amount: 160000,
    weightKg: 2000,
    pricePerKg: 80,
    customerOrSupplier: 'กลุ่มร้านไก่ทอดสยาม',
    date: '2023-10-21',
    createdAt: new Date('2023-10-21T09:15:00').getTime()
  },
  {
    type: 'expense',
    category: 'ค่าขนส่งและโลจิสติกส์ (Logistics)',
    title: 'ค่าน้ำมันรถห้องเย็นและค่าทางด่วน 4 คัน',
    amount: 85000,
    customerOrSupplier: 'ปั๊ม ปตท. & ทางพิเศษ',
    date: '2023-10-21',
    createdAt: new Date('2023-10-21T16:30:00').getTime()
  },
  // 22 Oct 2023
  {
    type: 'income',
    category: 'ปีกไก่ (Wing)',
    title: 'ส่งปีกไก่เต็มและปีกบน ศูนย์กระจายสินค้า',
    amount: 210000,
    weightKg: 2400,
    pricePerKg: 87.5,
    customerOrSupplier: 'บจก. ก้าวหน้า โฟรเซ่น',
    date: '2023-10-22',
    createdAt: new Date('2023-10-22T08:45:00').getTime()
  },
  {
    type: 'expense',
    category: 'ค่าบรรจุภัณฑ์ (Packaging)',
    title: 'สั่งซื้อถุงสูญญากาศและกล่องโฟมรักษาอุณหภูมิ',
    amount: 98000,
    customerOrSupplier: 'ไทยแพ็ค บรรจุภัณฑ์',
    date: '2023-10-22',
    createdAt: new Date('2023-10-22T13:00:00').getTime()
  },
  // 23 Oct 2023
  {
    type: 'income',
    category: 'อกไก่ (Breast)',
    title: 'ส่งมอบเนื้ออกไก่ลอกหนัง โรงงานแปรรูป',
    amount: 145000,
    weightKg: 1600,
    pricePerKg: 90.6,
    customerOrSupplier: 'เอเชียฟู้ด อินเตอร์เนชั่นแนล',
    date: '2023-10-23',
    createdAt: new Date('2023-10-23T10:00:00').getTime()
  },
  {
    type: 'expense',
    category: 'ค่าแรงพนักงาน (Labor Cost)',
    title: 'จ่ายค่าแรงกะพิเศษและโอทีแผนกเชือดตัดแต่ง',
    amount: 165000,
    customerOrSupplier: 'แผนกบัญชีและบุคคล',
    date: '2023-10-23',
    createdAt: new Date('2023-10-23T17:00:00').getTime()
  },
  // 24 Oct 2023
  {
    type: 'income',
    category: 'อื่นๆ (Others)',
    title: 'ขายส่งเครื่องใน โครงไก่ ซี่โครงไก่',
    amount: 195000,
    weightKg: 3900,
    pricePerKg: 50,
    customerOrSupplier: 'ตลาดสี่มุมเมือง โซนเนื้อสัตว์',
    date: '2023-10-24',
    createdAt: new Date('2023-10-24T07:30:00').getTime()
  },
  {
    type: 'expense',
    category: 'สาธารณูปโภคและอื่นๆ (Utilities & Others)',
    title: 'ค่าไฟฟ้าห้องเย็นและโรงงานผลิต ประจำปักษ์',
    amount: 62000,
    customerOrSupplier: 'การไฟฟ้านครหลวง',
    date: '2023-10-24',
    createdAt: new Date('2023-10-24T11:20:00').getTime()
  },
  // 25 Oct 2023
  {
    type: 'income',
    category: 'น่องไก่ (Drumstick)',
    title: 'จัดส่งน่องติดสะโพก ห้างค้าปลีก',
    amount: 160500,
    weightKg: 1950,
    pricePerKg: 82.3,
    customerOrSupplier: 'ดีซี บิ๊กซัพพลาย',
    date: '2023-10-25',
    createdAt: new Date('2023-10-25T09:00:00').getTime()
  },
  {
    type: 'expense',
    category: 'ต้นทุนวัตถุดิบ (Raw Material Cost)',
    title: 'สั่งซื้อไก่เนื้อล็อตเสริม ฟาร์มสระบุรี',
    amount: 98200,
    weightKg: 2200,
    customerOrSupplier: 'สระบุรี สหฟาร์มกรุ๊ป',
    date: '2023-10-25',
    createdAt: new Date('2023-10-25T15:10:00').getTime()
  },
  // 26 Oct 2023
  {
    type: 'income',
    category: 'อกไก่ (Breast)',
    title: 'ยอดปิดรอบบิล อกไก่ส่งออกและตลาดสด',
    amount: 189500,
    weightKg: 2100,
    pricePerKg: 90.2,
    customerOrSupplier: 'สหพาณิชย์ มีท แอนด์ ฟู้ดส์',
    date: '2023-10-26',
    createdAt: new Date('2023-10-26T16:00:00').getTime()
  },
  {
    type: 'expense',
    category: 'ต้นทุนวัตถุดิบ (Raw Material Cost)',
    title: 'ค่าเครื่องเทศและสารปรับสภาพเนื้อมาตรฐาน อย.',
    amount: 110000,
    customerOrSupplier: 'พรีเมียร์ สไปซ์ แอนด์ เคมิคอล',
    date: '2023-10-26',
    createdAt: new Date('2023-10-26T14:40:00').getTime()
  },
  // Historical summary backfill for total 1,245,000 / 854,200
  {
    type: 'income',
    category: 'ปีกไก่ (Wing)',
    title: 'ยอดขายปีกไก่และชิ้นส่วนรวมต้นเดือน ต.ค.',
    amount: 70000,
    customerOrSupplier: 'ลูกค้ารายย่อยประจำ',
    date: '2023-10-15',
    createdAt: new Date('2023-10-15T10:00:00').getTime()
  },
  {
    type: 'income',
    category: 'อกไก่ (Breast)',
    title: 'ยอดส่งมอบอกไก่แปรรูป สัปดาห์ที่ 2',
    amount: 115000,
    customerOrSupplier: 'บริษัท อาหารพร้อมปรุง จำกัด',
    date: '2023-10-12',
    createdAt: new Date('2023-10-12T10:00:00').getTime()
  },
  {
    type: 'expense',
    category: 'ค่าแรงพนักงาน (Labor Cost)',
    title: 'เงินเดือนพนักงานงวดต้นเดือน',
    amount: 116000,
    customerOrSupplier: 'ฝ่ายบัญชีการเงิน',
    date: '2023-10-05',
    createdAt: new Date('2023-10-05T12:00:00').getTime()
  }
];

// Seed initial transactions if collection is empty
export async function seedInitialDataIfEmpty() {
  try {
    const colRef = collection(db, 'transactions');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log('Seeding initial poultry wholesale transactions to Firebase Firestore...');
      for (const item of INITIAL_TRANSACTIONS) {
        await addDoc(colRef, item);
      }
      console.log('Firebase initial data seeding completed.');
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error seeding initial data to Firestore:', err);
    return false;
  }
}
