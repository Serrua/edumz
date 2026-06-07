import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type {
  Student,
  Teacher,
  ClassRoom,
  Subject,
  AttendanceSession,
  Grade,
  Payment,
  FeeStatus,
} from "./types";

// ─── helpers ─────────────────────────────────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2, 10);
}
function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── seed data ────────────────────────────────────────────────────────────────

export const SEED_SUBJECTS: Subject[] = [
  { id: "mat", name: "Matemática" },
  { id: "por", name: "Português" },
  { id: "fis", name: "Física" },
  { id: "bio", name: "Biologia" },
  { id: "his", name: "História" },
  { id: "ing", name: "Inglês" },
  { id: "qui", name: "Química" },
  { id: "geo", name: "Geografia" },
  { id: "inf", name: "Informática" },
];

export const SEED_TEACHERS: Teacher[] = [
  {
    id: "PROF-118",
    name: "Prof. Helena Sitoe",
    email: "helena.sitoe@escola.mz",
    phone: "+258 84 111 0001",
    subjectIds: ["mat", "fis"],
    classIds: ["12A"],
  },
  {
    id: "PROF-205",
    name: "Prof. José Macamo",
    email: "jose.macamo@escola.mz",
    phone: "+258 84 111 0002",
    subjectIds: ["por", "his"],
    classIds: ["11B"],
  },
  {
    id: "PROF-312",
    name: "Prof. Ana Tembe",
    email: "ana.tembe@escola.mz",
    phone: "+258 84 111 0003",
    subjectIds: ["bio", "qui"],
    classIds: ["10C"],
  },
  {
    id: "PROF-401",
    name: "Prof. Pedro Mondlane",
    email: "pedro.mondlane@escola.mz",
    phone: "+258 84 111 0004",
    subjectIds: ["ing", "geo"],
    classIds: [],
  },
  {
    id: "PROF-520",
    name: "Prof. Maria Chissano",
    email: "maria.chissano@escola.mz",
    phone: "+258 84 111 0005",
    subjectIds: ["inf", "mat"],
    classIds: [],
  },
];

export const SEED_CLASSES: ClassRoom[] = [
  {
    id: "12A",
    name: "12ª A",
    grade: "12",
    section: "A",
    directorId: "PROF-118",
    subjectIds: ["mat", "por", "fis", "his", "ing"],
  },
  {
    id: "11B",
    name: "11ª B",
    grade: "11",
    section: "B",
    directorId: "PROF-205",
    subjectIds: ["mat", "por", "bio", "qui", "geo"],
  },
  {
    id: "10C",
    name: "10ª C",
    grade: "10",
    section: "C",
    directorId: "PROF-312",
    subjectIds: ["mat", "por", "bio", "his", "inf"],
  },
];

export const SEED_STUDENTS: Student[] = [
  { id: "EST-2025-0142", name: "Aurélio Macamo",   email: "aurelio.macamo@escola.mz",   phone: "+258 84 222 0001", classId: "12A", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3500, feeBalance: 0 },
  { id: "EST-2025-0143", name: "Beatriz Cossa",    email: "beatriz.cossa@escola.mz",    phone: "+258 84 222 0002", classId: "12A", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3500, feeBalance: 0 },
  { id: "EST-2025-0144", name: "Edmilson Mucavel", email: "edmilson.mucavel@escola.mz", phone: "+258 84 222 0003", classId: "12A", enrollmentDate: "2025-02-01", feeStatus: "overdue", monthlyFee: 3500, feeBalance: 7000 },
  { id: "EST-2025-0145", name: "Nilza Chongo",     email: "nilza.chongo@escola.mz",     phone: "+258 84 222 0004", classId: "12A", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3500, feeBalance: 0 },
  { id: "EST-2025-0201", name: "Carlos Tembe",     email: "carlos.tembe@escola.mz",     phone: "+258 84 222 0005", classId: "11B", enrollmentDate: "2025-02-01", feeStatus: "pending", monthlyFee: 3200, feeBalance: 3200 },
  { id: "EST-2025-0202", name: "Fábia Sithole",    email: "fabia.sithole@escola.mz",    phone: "+258 84 222 0006", classId: "11B", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3200, feeBalance: 0 },
  { id: "EST-2025-0203", name: "Isaque Zunguze",   email: "isaque.zunguze@escola.mz",   phone: "+258 84 222 0007", classId: "11B", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3200, feeBalance: 0 },
  { id: "EST-2025-0204", name: "Osvaldo Guambe",   email: "osvaldo.guambe@escola.mz",   phone: "+258 84 222 0008", classId: "11B", enrollmentDate: "2025-02-01", feeStatus: "overdue", monthlyFee: 3200, feeBalance: 9600 },
  { id: "EST-2025-0301", name: "Dalila Ngoenha",   email: "dalila.ngoenha@escola.mz",   phone: "+258 84 222 0009", classId: "10C", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3000, feeBalance: 0 },
  { id: "EST-2025-0302", name: "Gabriel Nuvunga",  email: "gabriel.nuvunga@escola.mz",  phone: "+258 84 222 0010", classId: "10C", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3000, feeBalance: 0 },
  { id: "EST-2025-0303", name: "Joana Baloi",      email: "joana.baloi@escola.mz",      phone: "+258 84 222 0011", classId: "10C", enrollmentDate: "2025-02-01", feeStatus: "pending", monthlyFee: 3000, feeBalance: 3000 },
  { id: "EST-2025-0304", name: "Mário Chirinda",   email: "mario.chirinda@escola.mz",   phone: "+258 84 222 0012", classId: "10C", enrollmentDate: "2025-02-01", feeStatus: "paid",    monthlyFee: 3000, feeBalance: 0 },
];

export const SEED_GRADES: Grade[] = [
  // Aurélio (EST-2025-0142) - 12A
  { id: "g001", studentId: "EST-2025-0142", classId: "12A", subjectId: "mat", teacherId: "PROF-118", value: 16, type: "teste",   semester: 1, date: "2025-03-15", description: "Teste 1" },
  { id: "g002", studentId: "EST-2025-0142", classId: "12A", subjectId: "fis", teacherId: "PROF-118", value: 15, type: "teste",   semester: 1, date: "2025-03-20", description: "Teste 1" },
  { id: "g003", studentId: "EST-2025-0142", classId: "12A", subjectId: "por", teacherId: "PROF-205", value: 14, type: "teste",   semester: 1, date: "2025-03-18", description: "Teste 1" },
  { id: "g004", studentId: "EST-2025-0142", classId: "12A", subjectId: "his", teacherId: "PROF-205", value: 13, type: "trabalho", semester: 1, date: "2025-04-01", description: "Trabalho de grupo" },
  { id: "g005", studentId: "EST-2025-0142", classId: "12A", subjectId: "ing", teacherId: "PROF-401", value: 17, type: "teste",   semester: 1, date: "2025-03-22", description: "Teste 1" },
  { id: "g006", studentId: "EST-2025-0142", classId: "12A", subjectId: "mat", teacherId: "PROF-118", value: 18, type: "exame",   semester: 1, date: "2025-05-10", description: "Exame 1º Semestre" },
  // Beatriz (EST-2025-0143)
  { id: "g007", studentId: "EST-2025-0143", classId: "12A", subjectId: "mat", teacherId: "PROF-118", value: 18, type: "teste",   semester: 1, date: "2025-03-15", description: "Teste 1" },
  { id: "g008", studentId: "EST-2025-0143", classId: "12A", subjectId: "fis", teacherId: "PROF-118", value: 17, type: "teste",   semester: 1, date: "2025-03-20", description: "Teste 1" },
  { id: "g009", studentId: "EST-2025-0143", classId: "12A", subjectId: "por", teacherId: "PROF-205", value: 16, type: "teste",   semester: 1, date: "2025-03-18", description: "Teste 1" },
  // Edmilson (EST-2025-0144)
  { id: "g010", studentId: "EST-2025-0144", classId: "12A", subjectId: "mat", teacherId: "PROF-118", value: 12, type: "teste",   semester: 1, date: "2025-03-15", description: "Teste 1" },
  { id: "g011", studentId: "EST-2025-0144", classId: "12A", subjectId: "fis", teacherId: "PROF-118", value: 10, type: "teste",   semester: 1, date: "2025-03-20", description: "Teste 1" },
  // Nilza (EST-2025-0145)
  { id: "g012", studentId: "EST-2025-0145", classId: "12A", subjectId: "mat", teacherId: "PROF-118", value: 15, type: "teste",   semester: 1, date: "2025-03-15", description: "Teste 1" },
  { id: "g013", studentId: "EST-2025-0145", classId: "12A", subjectId: "fis", teacherId: "PROF-118", value: 16, type: "teste",   semester: 1, date: "2025-03-20", description: "Teste 1" },
  // Carlos (EST-2025-0201)
  { id: "g014", studentId: "EST-2025-0201", classId: "11B", subjectId: "mat", teacherId: "PROF-520", value: 13, type: "teste",   semester: 1, date: "2025-03-16", description: "Teste 1" },
  { id: "g015", studentId: "EST-2025-0201", classId: "11B", subjectId: "por", teacherId: "PROF-205", value: 14, type: "teste",   semester: 1, date: "2025-03-19", description: "Teste 1" },
];

export const SEED_ATTENDANCE: AttendanceSession[] = [
  {
    id: "att001",
    date: "2025-06-02",
    classId: "12A",
    subjectId: "mat",
    teacherId: "PROF-118",
    records: [
      { studentId: "EST-2025-0142", present: true,  justified: false },
      { studentId: "EST-2025-0143", present: true,  justified: false },
      { studentId: "EST-2025-0144", present: false, justified: false },
      { studentId: "EST-2025-0145", present: true,  justified: false },
    ],
  },
  {
    id: "att002",
    date: "2025-06-03",
    classId: "12A",
    subjectId: "fis",
    teacherId: "PROF-118",
    records: [
      { studentId: "EST-2025-0142", present: true,  justified: false },
      { studentId: "EST-2025-0143", present: true,  justified: false },
      { studentId: "EST-2025-0144", present: true,  justified: false },
      { studentId: "EST-2025-0145", present: false, justified: true, notes: "Doença" },
    ],
  },
  {
    id: "att003",
    date: "2025-06-04",
    classId: "12A",
    subjectId: "mat",
    teacherId: "PROF-118",
    records: [
      { studentId: "EST-2025-0142", present: true,  justified: false },
      { studentId: "EST-2025-0143", present: false, justified: false },
      { studentId: "EST-2025-0144", present: false, justified: false },
      { studentId: "EST-2025-0145", present: true,  justified: false },
    ],
  },
  {
    id: "att004",
    date: "2025-06-05",
    classId: "11B",
    subjectId: "por",
    teacherId: "PROF-205",
    records: [
      { studentId: "EST-2025-0201", present: true,  justified: false },
      { studentId: "EST-2025-0202", present: true,  justified: false },
      { studentId: "EST-2025-0203", present: true,  justified: false },
      { studentId: "EST-2025-0204", present: false, justified: false },
    ],
  },
];

export const SEED_PAYMENTS: Payment[] = [
  { id: "pay001", studentId: "EST-2025-0142", amount: 3500, date: "2025-06-01", method: "M-Pesa",    status: "paid",    month: "2025-06", reference: "MP25060001" },
  { id: "pay002", studentId: "EST-2025-0142", amount: 3500, date: "2025-05-02", method: "M-Pesa",    status: "paid",    month: "2025-05", reference: "MP25050001" },
  { id: "pay003", studentId: "EST-2025-0142", amount: 3500, date: "2025-04-01", method: "M-Pesa",    status: "paid",    month: "2025-04", reference: "MP25040001" },
  { id: "pay004", studentId: "EST-2025-0143", amount: 3500, date: "2025-06-03", method: "Banco",     status: "paid",    month: "2025-06", reference: "BNK25060002" },
  { id: "pay005", studentId: "EST-2025-0144", amount: 3500, date: "2025-04-01", method: "M-Pesa",    status: "paid",    month: "2025-04", reference: "MP25040003" },
  { id: "pay006", studentId: "EST-2025-0144", amount: 3500, date: "2025-06-01", method: "M-Pesa",    status: "overdue", month: "2025-05" },
  { id: "pay007", studentId: "EST-2025-0144", amount: 3500, date: "2025-06-01", method: "M-Pesa",    status: "overdue", month: "2025-06" },
  { id: "pay008", studentId: "EST-2025-0145", amount: 3500, date: "2025-06-02", method: "Numerário", status: "paid",    month: "2025-06", reference: "NUM25060004" },
  { id: "pay009", studentId: "EST-2025-0201", amount: 3200, date: "2025-06-01", method: "M-Pesa",    status: "pending", month: "2025-06" },
  { id: "pay010", studentId: "EST-2025-0202", amount: 3200, date: "2025-06-04", method: "Banco",     status: "paid",    month: "2025-06", reference: "BNK25060005" },
  { id: "pay011", studentId: "EST-2025-0203", amount: 3200, date: "2025-06-01", method: "M-Pesa",    status: "paid",    month: "2025-06", reference: "MP25060006" },
  { id: "pay012", studentId: "EST-2025-0204", amount: 3200, date: "2025-04-01", method: "M-Pesa",    status: "paid",    month: "2025-04", reference: "MP25040007" },
  { id: "pay013", studentId: "EST-2025-0204", amount: 3200, date: "2025-06-01", method: "M-Pesa",    status: "overdue", month: "2025-05" },
  { id: "pay014", studentId: "EST-2025-0204", amount: 3200, date: "2025-06-01", method: "M-Pesa",    status: "overdue", month: "2025-06" },
  { id: "pay015", studentId: "EST-2025-0204", amount: 3200, date: "2025-04-01", method: "M-Pesa",    status: "overdue", month: "2025-03" },
  { id: "pay016", studentId: "EST-2025-0301", amount: 3000, date: "2025-06-05", method: "M-Pesa",    status: "paid",    month: "2025-06", reference: "MP25060008" },
  { id: "pay017", studentId: "EST-2025-0302", amount: 3000, date: "2025-06-02", method: "Banco",     status: "paid",    month: "2025-06", reference: "BNK25060009" },
  { id: "pay018", studentId: "EST-2025-0303", amount: 3000, date: "2025-06-01", method: "M-Pesa",    status: "pending", month: "2025-06" },
  { id: "pay019", studentId: "EST-2025-0304", amount: 3000, date: "2025-06-03", method: "Numerário", status: "paid",    month: "2025-06", reference: "NUM25060010" },
];

// ─── context ─────────────────────────────────────────────────────────────────

interface AppContextValue {
  subjects: Subject[];
  students: Student[];
  teachers: Teacher[];
  classes: ClassRoom[];
  attendance: AttendanceSession[];
  grades: Grade[];
  payments: Payment[];

  // students
  addStudent: (s: Omit<Student, "id">) => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // teachers
  addTeacher: (t: Omit<Teacher, "id">) => void;
  updateTeacher: (id: string, patch: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;

  // classes
  addClass: (c: Omit<ClassRoom, "id">) => void;
  updateClass: (id: string, patch: Partial<ClassRoom>) => void;
  deleteClass: (id: string) => void;

  // attendance
  saveAttendance: (session: Omit<AttendanceSession, "id">) => void;

  // grades
  addGrade: (g: Omit<Grade, "id">) => void;
  updateGrade: (id: string, patch: Partial<Grade>) => void;
  deleteGrade: (id: string) => void;

  // payments
  addPayment: (p: Omit<Payment, "id">) => void;
  updatePaymentStatus: (id: string, status: FeeStatus) => void;
}


const AppContext = createContext<AppContextValue>(null!);

export function AppProvider({ children }: { children: ReactNode }) {
  const [subjects] = useState<Subject[]>(() => load("edu_subjects", SEED_SUBJECTS));
  const [students, setStudents] = useState<Student[]>(() => load("edu_students", SEED_STUDENTS));
  const [teachers, setTeachers] = useState<Teacher[]>(() => load("edu_teachers", SEED_TEACHERS));
  const [classes, setClasses] = useState<ClassRoom[]>(() => load("edu_classes", SEED_CLASSES));
  const [attendance, setAttendance] = useState<AttendanceSession[]>(() => load("edu_attendance", SEED_ATTENDANCE));
  const [grades, setGrades] = useState<Grade[]>(() => load("edu_grades", SEED_GRADES));
  const [payments, setPayments] = useState<Payment[]>(() => load("edu_payments", SEED_PAYMENTS));

  const mut = <T,>(key: string, setter: (v: T[]) => void, next: T[]) => {
    setter(next);
    save(key, next);
  };

  // students
  const addStudent = useCallback((data: Omit<Student, "id">) => {
    const s: Student = { ...data, id: `EST-${new Date().getFullYear()}-${uid()}` };
    setStudents((prev) => { const next = [...prev, s]; save("edu_students", next); return next; });
  }, []);
  const updateStudent = useCallback((id: string, patch: Partial<Student>) => {
    setStudents((prev) => { const next = prev.map((s) => s.id === id ? { ...s, ...patch } : s); save("edu_students", next); return next; });
  }, []);
  const deleteStudent = useCallback((id: string) => {
    setStudents((prev) => { const next = prev.filter((s) => s.id !== id); save("edu_students", next); return next; });
  }, []);

  // teachers
  const addTeacher = useCallback((data: Omit<Teacher, "id">) => {
    const t: Teacher = { ...data, id: `PROF-${uid()}` };
    setTeachers((prev) => { const next = [...prev, t]; save("edu_teachers", next); return next; });
  }, []);
  const updateTeacher = useCallback((id: string, patch: Partial<Teacher>) => {
    setTeachers((prev) => { const next = prev.map((t) => t.id === id ? { ...t, ...patch } : t); save("edu_teachers", next); return next; });
  }, []);
  const deleteTeacher = useCallback((id: string) => {
    setTeachers((prev) => { const next = prev.filter((t) => t.id !== id); save("edu_teachers", next); return next; });
  }, []);

  // classes
  const addClass = useCallback((data: Omit<ClassRoom, "id">) => {
    const c: ClassRoom = { ...data, id: `${data.grade}${data.section}` };
    setClasses((prev) => { const next = [...prev, c]; save("edu_classes", next); return next; });
  }, []);
  const updateClass = useCallback((id: string, patch: Partial<ClassRoom>) => {
    setClasses((prev) => { const next = prev.map((c) => c.id === id ? { ...c, ...patch } : c); save("edu_classes", next); return next; });
  }, []);
  const deleteClass = useCallback((id: string) => {
    setClasses((prev) => { const next = prev.filter((c) => c.id !== id); save("edu_classes", next); return next; });
  }, []);

  // attendance
  const saveAttendance = useCallback((session: Omit<AttendanceSession, "id">) => {
    setAttendance((prev) => {
      const existing = prev.findIndex((a) => a.date === session.date && a.classId === session.classId && a.subjectId === session.subjectId);
      const item: AttendanceSession = { ...session, id: existing >= 0 ? prev[existing].id : uid() };
      const next = existing >= 0 ? prev.map((a, i) => i === existing ? item : a) : [...prev, item];
      save("edu_attendance", next);
      return next;
    });
  }, []);

  // grades
  const addGrade = useCallback((data: Omit<Grade, "id">) => {
    const g: Grade = { ...data, id: uid() };
    setGrades((prev) => { const next = [...prev, g]; save("edu_grades", next); return next; });
  }, []);
  const updateGrade = useCallback((id: string, patch: Partial<Grade>) => {
    setGrades((prev) => { const next = prev.map((g) => g.id === id ? { ...g, ...patch } : g); save("edu_grades", next); return next; });
  }, []);
  const deleteGrade = useCallback((id: string) => {
    setGrades((prev) => { const next = prev.filter((g) => g.id !== id); save("edu_grades", next); return next; });
  }, []);

  // payments
  const addPayment = useCallback((data: Omit<Payment, "id">) => {
    const p: Payment = { ...data, id: uid() };
    setPayments((prev) => { const next = [...prev, p]; save("edu_payments", next); return next; });
  }, []);
  const updatePaymentStatus = useCallback((id: string, status: FeeStatus) => {
    setPayments((prev) => { const next = prev.map((p) => p.id === id ? { ...p, status } : p); save("edu_payments", next); return next; });
  }, []);

  return (
    <AppContext.Provider
      value={{
        subjects, students, teachers, classes, attendance, grades, payments,
        addStudent, updateStudent, deleteStudent,
        addTeacher, updateTeacher, deleteTeacher,
        addClass, updateClass, deleteClass,
        saveAttendance,
        addGrade, updateGrade, deleteGrade,
        addPayment, updatePaymentStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
