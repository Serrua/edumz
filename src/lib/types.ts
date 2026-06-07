export type FeeStatus = "paid" | "pending" | "overdue";
export type PaymentMethod = "M-Pesa" | "Banco" | "Numerário";
export type GradeType = "teste" | "exame" | "trabalho" | "projecto";

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  classId: string;
  enrollmentDate: string;
  feeStatus: FeeStatus;
  monthlyFee: number;
  feeBalance: number; // total owed (0 if paid)
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subjectIds: string[];
  classIds: string[]; // classes they direct
}

export interface ClassRoom {
  id: string;
  name: string; // "12A"
  grade: string; // "12"
  section: string; // "A"
  directorId: string; // teacher id
  subjectIds: string[];
}

export interface Subject {
  id: string;
  name: string;
}

export interface AttendanceSession {
  id: string;
  date: string; // "YYYY-MM-DD"
  classId: string;
  subjectId: string;
  teacherId: string;
  records: AttendanceEntry[];
}

export interface AttendanceEntry {
  studentId: string;
  present: boolean;
  justified: boolean;
  notes?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  value: number; // 0–20
  type: GradeType;
  semester: 1 | 2;
  date: string;
  description?: string;
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  status: FeeStatus;
  month: string; // "2025-01"
  reference?: string;
}
