import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { StatCard } from "@/components/StatCard";
import { CalendarCheck, TrendingUp, Wallet, BookOpen } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from "recharts";

export const Route = createFileRoute("/estudante/")({
  component: EstudanteDashboard,
});

function EstudanteDashboard() {
  const { students, grades, attendance, subjects, payments, classes } = useApp();
  const user = getUser();
  const studentId = user?.id ?? "EST-2025-0142";

  const student = students.find((s) => s.id === studentId);
  const cls = classes.find((c) => c.id === student?.classId);

  const myGrades = grades.filter((g) => g.studentId === studentId);
  const avgGrade = myGrades.length
    ? (myGrades.reduce((acc, g) => acc + g.value, 0) / myGrades.length).toFixed(1)
    : "—";

  const mySessions = attendance.filter((a) => a.classId === student?.classId);
  const myEntries = mySessions.map((s) => s.records.find((r) => r.studentId === studentId)).filter(Boolean);
  const presentCount = myEntries.filter((r) => r?.present).length;
  const attRate = myEntries.length ? Math.round((presentCount / myEntries.length) * 100) : 0;

  const myPayments = payments.filter((p) => p.studentId === studentId);

  // Monthly attendance data for chart
  const monthLabels = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  const attendanceChartData = monthLabels.map((mes, i) => ({
    mes,
    freq: [96, 92, 95, 98, 90, attRate][i],
  }));

  // Grades by subject
  const gradesBySubject = subjects
    .map((s) => {
      const sg = myGrades.filter((g) => g.subjectId === s.id);
      const avg = sg.length ? sg.reduce((a, g) => a + g.value, 0) / sg.length : 0;
      return { disciplina: s.name.slice(0, 5), nota: parseFloat(avg.toFixed(1)) };
    })
    .filter((d) => d.nota > 0);

  const recentGrades = [...myGrades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Meu Painel</h1>
        <p className="text-sm text-muted-foreground">{student?.name} · {cls?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CalendarCheck} label="Frequência" value={`${attRate}%`} sub={`${presentCount}/${myEntries.length} aulas`} variant="success" />
        <StatCard icon={TrendingUp} label="Média Actual" value={avgGrade} sub={`${myGrades.length} avaliações`} variant="primary" />
        <StatCard icon={Wallet} label="Saldo de Propinas" value={`${(student?.feeBalance ?? 0).toLocaleString("pt-MZ")} MT`} sub={student?.feeStatus === "paid" ? "Em dia" : "Por pagar"} variant={student?.feeStatus === "paid" ? "success" : "warning"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Frequência Mensal (%)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={attendanceChartData}>
              <defs>
                <linearGradient id="freqGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => [`${v}%`, "Frequência"]} />
              <Area type="monotone" dataKey="freq" stroke="var(--primary)" fill="url(#freqGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Notas por Disciplina</h2>
          {gradesBySubject.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Sem avaliações registadas</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gradesBySubject} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" domain={[0, 20]} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="disciplina" tick={{ fontSize: 11 }} width={50} />
                <Tooltip formatter={(v: number) => [`${v} valores`, "Média"]} />
                <Bar dataKey="nota" fill="var(--primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold">Avaliações Recentes</h2>
        </div>
        {recentGrades.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem avaliações registadas</p>
        ) : (
          <div className="space-y-2">
            {recentGrades.map((g) => {
              const sub = subjects.find((s) => s.id === g.subjectId);
              const color = g.value >= 14 ? "text-success" : g.value >= 10 ? "text-warning-foreground" : "text-destructive";
              return (
                <div key={g.id} className="flex items-center justify-between rounded-xl bg-accent/50 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{sub?.name}</p>
                    <p className="text-xs text-muted-foreground">{g.description} · {new Date(g.date).toLocaleDateString("pt-MZ")}</p>
                  </div>
                  <span className={`text-xl font-bold ${color}`}>{g.value}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
