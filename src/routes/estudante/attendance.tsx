import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/estudante/attendance")({
  component: StudentAttendancePage,
});

function StudentAttendancePage() {
  const { students, attendance, subjects, classes } = useApp();
  const user = getUser();
  const studentId = user?.id ?? "EST-2025-0142";

  const student = students.find((s) => s.id === studentId);
  const cls = classes.find((c) => c.id === student?.classId);

  const mySessions = attendance.filter((a) => a.classId === student?.classId);
  const myEntries = mySessions.flatMap((s) => {
    const entry = s.records.find((r) => r.studentId === studentId);
    return entry ? [{ ...entry, date: s.date, subjectId: s.subjectId }] : [];
  });

  const presentCount = myEntries.filter((e) => e.present).length;
  const justifiedCount = myEntries.filter((e) => !e.present && e.justified).length;
  const absentCount = myEntries.filter((e) => !e.present && !e.justified).length;
  const attRate = myEntries.length ? Math.round((presentCount / myEntries.length) * 100) : 0;

  const bySubject = subjects
    .map((s) => {
      const ses = mySessions.filter((a) => a.subjectId === s.id);
      const total = ses.length;
      const present = ses.filter((a) => a.records.find((r) => r.studentId === studentId)?.present).length;
      return { name: s.name, total, present, rate: total ? Math.round((present / total) * 100) : 0 };
    })
    .filter((s) => s.total > 0);

  const sorted = [...myEntries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Minha Frequência</h1>
        <p className="text-sm text-muted-foreground">{cls?.name} — {student?.name}</p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Taxa Geral", value: `${attRate}%`, color: "text-primary", icon: null },
          { label: "Presenças", value: presentCount.toString(), color: "text-success", icon: CheckCircle },
          { label: "Faltas Justificadas", value: justifiedCount.toString(), color: "text-warning-foreground", icon: AlertCircle },
          { label: "Faltas Injustificadas", value: absentCount.toString(), color: "text-destructive", icon: XCircle },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 text-center">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* By subject */}
      {bySubject.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Frequência por Disciplina</h2>
          <div className="space-y-3">
            {bySubject.map((s) => (
              <div key={s.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className={`font-semibold ${s.rate >= 75 ? "text-success" : s.rate >= 60 ? "text-warning-foreground" : "text-destructive"}`}>
                    {s.present}/{s.total} ({s.rate}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${s.rate >= 75 ? "bg-success" : s.rate >= 60 ? "bg-warning-foreground" : "bg-destructive"}`}
                    style={{ width: `${s.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session log */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold">Histórico de Sessões</h2>
        </div>
        <div className="divide-y divide-border">
          {sorted.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">Sem registos de frequência</p>
          )}
          {sorted.map((e, i) => {
            const sub = subjects.find((s) => s.id === e.subjectId);
            return (
              <div key={i} className="flex items-center gap-4 px-5 py-3 hover:bg-accent/40">
                {e.present ? (
                  <CheckCircle className="h-5 w-5 shrink-0 text-success" />
                ) : e.justified ? (
                  <AlertCircle className="h-5 w-5 shrink-0 text-warning-foreground" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-destructive" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{sub?.name ?? e.subjectId}</p>
                  <p className="text-xs text-muted-foreground">{new Date(e.date).toLocaleDateString("pt-MZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <span className={`text-xs font-medium ${e.present ? "text-success" : e.justified ? "text-warning-foreground" : "text-destructive"}`}>
                  {e.present ? "Presente" : e.justified ? "Justificado" : "Ausente"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
