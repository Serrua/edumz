import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { StatCard } from "@/components/StatCard";
import { Users, CalendarCheck, TrendingUp, ClipboardList } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export const Route = createFileRoute("/professor/")({
  component: ProfessorDashboard,
});

function ProfessorDashboard() {
  const { students, classes, attendance, grades } = useApp();
  const user = getUser();
  const teacherId = user?.id ?? "PROF-118";

  // teacher's classes
  const myClasses = classes.filter((c) => c.directorId === teacherId);
  // attendance sessions taught by this teacher
  const mySessions = attendance.filter((a) => a.teacherId === teacherId);
  // all students in teacher's classes
  const myStudentIds = new Set(students.filter((s) => myClasses.some((c) => c.id === s.classId)).map((s) => s.id));

  const totalEntries = mySessions.reduce((acc, s) => acc + s.records.length, 0);
  const presentEntries = mySessions.reduce((acc, s) => acc + s.records.filter((r) => r.present).length, 0);
  const attRate = totalEntries ? Math.round((presentEntries / totalEntries) * 100) : 0;

  const recentSessions = [...mySessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  // grade distribution for my classes
  const myGrades = grades.filter((g) => myClasses.some((c) => c.id === g.classId) && g.teacherId === teacherId);
  const gradeDistribution = [
    { range: "0–9", count: myGrades.filter((g) => g.value < 10).length },
    { range: "10–12", count: myGrades.filter((g) => g.value >= 10 && g.value < 13).length },
    { range: "13–15", count: myGrades.filter((g) => g.value >= 13 && g.value < 16).length },
    { range: "16–18", count: myGrades.filter((g) => g.value >= 16 && g.value < 19).length },
    { range: "19–20", count: myGrades.filter((g) => g.value >= 19).length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Painel do Professor</h1>
        <p className="text-sm text-muted-foreground">Bem-vindo, {user?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Meus Estudantes" value={myStudentIds.size.toString()} sub={`${myClasses.length} turma(s)`} variant="primary" />
        <StatCard icon={CalendarCheck} label="Taxa de Frequência" value={`${attRate}%`} sub={`${mySessions.length} sessões registadas`} variant="success" />
        <StatCard icon={ClipboardList} label="Avaliações Lançadas" value={myGrades.length.toString()} sub="Este semestre" variant="muted" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Distribuição de Notas</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gradeDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Estudantes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Sessões Recentes</h2>
          {recentSessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma sessão registada</p>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((s) => {
                const cls = classes.find((c) => c.id === s.classId);
                const present = s.records.filter((r) => r.present).length;
                const total = s.records.length;
                return (
                  <div key={s.id} className="flex items-center justify-between rounded-xl bg-accent/50 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{cls?.name} — {new Date(s.date).toLocaleDateString("pt-MZ")}</p>
                      <p className="text-xs text-muted-foreground">{present}/{total} presentes</p>
                    </div>
                    <span className={`text-sm font-semibold ${present / total >= 0.8 ? "text-success" : "text-warning-foreground"}`}>
                      {total ? Math.round((present / total) * 100) : 0}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
