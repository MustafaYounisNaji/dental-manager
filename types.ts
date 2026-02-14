
export interface PastTreatment {
  id: string;
  date: string;
  procedure: string;
  notes: string;
  doctor: string;
  toothNumber?: number;
  teethNumbers?: number[]; // لدعم الجسور والعمليات المتعددة
  totalAmount?: number;
  paidAmount?: number;
  remainingAmount?: number;
  transactionId?: string; // رابط العملية المالية
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: 'ذكر' | 'أنثى';
  medicalHistory: string[];
  chronicConditions: string[];
  allergies: string[];
  pastTreatments: PastTreatment[];
  pastDentalHistory?: string[]; // سجل الأسنان السابق قبل الانضمام للعيادة
  lastVisit?: string;
  lastVisitStatus?: 'مؤكد' | 'انتظار' | 'تم' | 'ملغي';
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  duration: number; // المدة بالدقائق
  treatment: string;
  doctorName: string;
  status: 'مؤكد' | 'انتظار' | 'تم' | 'ملغي';
  cost?: number;
  paidAmount?: number;
  remainingAmount?: number;
  toothNumber?: number;
  teethNumbers?: number[];
}

export interface Transaction {
  id: string;
  patientId: string;
  patientName: string;
  amount: number;
  date: string;
  type: 'دفع' | 'مرتجع';
  method: 'نقدي' | 'بطاقة' | 'تحويل';
  note?: string;
}

export interface LabOrder {
  id: string;
  patientId: string;
  patientName: string;
  labName: string;
  item: string;
  status: 'مرسل' | 'قيد العمل' | 'تم الاستلام';
  orderDate: string;
  deliveryDate: string;
  cost: number;
}

export interface ClinicStats {
  totalPatients: number;
  appointmentsToday: number;
  monthlyRevenue: number;
  pendingReviews: number;
}

export type View = 'dashboard' | 'appointments' | 'patients' | 'ai-assistant' | 'weekly-schedule' | 'finances' | 'lab' | 'settings';
