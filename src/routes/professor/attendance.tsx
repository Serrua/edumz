import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Save } from "lucide-react";
import type { AttendanceEntry } from "@/lib/types";

export const Route = createFileRoute("/professor/attendance")({
  component: AttendancePage,
});

function AttendancePage() {
  const { classes, students, subjects, attendance, saveAttendance } = useApp();
  const user = getUser();
  const teacherId = user?.id ?? "PROF-118";

  const myClasses = classes.filter((c) => c.directorId === teacherId);
  const today = new Date().toISOString().slice(0, 10);

  const [selectedClass, setSelectedClass] = useState(myClasses[0]?.id ?? "");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [date, setDate] = useState(today);
  const [records, setRecords] = useState<AttendanceEntry[]>([]);
  const [saved, setSaved] = useState(false);

  const cls = classes.find((c) => c.id === selectedClass);
  const classStudents = students.filter((s) => s.classId === selectedClass);
  const availableSubjects = cls ? subjects.filter((s) => cls.subjectIds.includes(s.id)) : [];

  // Load existing session if any
  const loadSession = (classId: string, subjectId: string, d: string) => {
    const existing = attendance.find((a) => a.classId === classId && a.subjectId === subjectId && a.date === d);
    if (existing) {
      setRecords(existing.records.map((r) => ({ ...r })));
    } else {
      // initialise all as present
      const classS = students.filter((s) => s.classId === classId);
      setRecords(classS.map((s) => ({ studentId: s.id, present: true, justified: false })));
    }
    setSaved(false);
  };

  const handleClassChange = (cid: string) => {
    setSelectedClass(cid);
    setSelectedSubject("");
    setRecords([]);
  };

  const handleSubjectChange = (sid: string) => {
    setSelectedSubject(sid);
    loadSession(selectedClass, sid, date);
  };

  const handleDateChange = (d: string) => {
    setDate(d);
    if (selectedSubject) loadSession(selectedClass, selectedSubject, d);
  };

  const togglePresent = (studentId: string) => {
    setRecords((prev) =>
      prev.map((r) => r.studentId === studentId ? { ...r, present: !r.present, justified: false } : r)
    );
    setSaved(false);
  };

  const toggleJustified = (studentId: string) => {
    setRecords((prev) =>
      prev.map((r) => r.studentId === studentId ? { ...r, justified: !r.justified } : r)
    );
    setSaved(false);
  };

  const markAll = (present: boolean) => {
    setRecords((prev) => prev.map((r) => ({ ...r, present, justified: false })));
    setSaved(false);
  };

  const handleSave = () => {
    if (!selectedClass || !selectedSubject) return;
    saveAttendance({ date, classId: selectedClass, subjectId: selectedSubject, teacherId, records });
    setSaved(true);
  };

  const presentCount = records.filter((r) => r.present).length;
  const absentCount = records.filter((r) => !r.present).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Registo de Frequência</h1>
        <p className="text-sm text-muted-foreground">Marque a presença dos estudantes por sessão</p>
      </div>

      {/* Session selector */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Sessão</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Turma</label>
            <select value={selectedClass} onChange={(e) => handleClassChange(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
              <option value="">Seleccionar turma</option>
              {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Disciplina</label>
            <select value={selectedSubject} onChange={(e) => handleSubjectChange(e.target.value)}
              disabled={!selectedClass}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring disabled:opacity-50">
              <option value="">Seleccionar disciplina</option>
              {availableSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Data</label>
            <input type="date" value={date} onChange={(e) => handleDateChange(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
          </div>
        </div>
      </div>

      {/* Attendance list */}
      {records.length > 0 && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="font-semibold">Lista de Presença</p>
              <p className="text-sm text-muted-foreground">
                <span className="text-success font-medium">{presentCount} presentes</span>
                {" · "}
                <span className="text-destructive font-medium">{absentCount} ausentes</span>
                {" · "}
                {records.length} total
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => markAll(true)}>Todos presentes</Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => markAll(false)}>Todos ausentes</Button>
            </div>
          </div>

          <div className="divide-y divide-border">
            {classStudents.map((s) => {
              const entry = records.find((r) => r.studentId === s.id);
              if (!entry) return null;
              return (
                <div key={s.id} className="flex items-center gap-4 px-5 py-3 hover:bg-accent/40">
                  <button
                    onClick={() => togglePresent(s.id)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                      entry.present
                        ? "bg-success/15 text-success hover:bg-success/25"
                        : "bg-destructive/15 text-destructive hover:bg-destructive/25"
                    }`}
                  >
                    {entry.present ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {entry.present ? "Presente" : "Ausente"}
                  </button>

                  <div className="flex-1">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.id}</p>
                  </div>

                  {!entry.present && (
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                      <input
                        type="checkbox" checked={entry.justified}
                        onChange={() => toggleJustified(s.id)}
                        className="accent-primary"
                      />
                      Justificado
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          <div className="border-t border-border px-5 py-4 flex items-center justify-between">
            {saved && <p className="text-sm text-success font-medium">Frequência guardada com sucesso!</p>}
            {!saved && <span />}
            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" /> Guardar Frequência
            </Button>
          </div>
        </div>
      )}

      {!selectedSubject && (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
          Seleccione a turma e a disciplina para registar a frequência.
        </div>
      )}
    </div>
  );
}
