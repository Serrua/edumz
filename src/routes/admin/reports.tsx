import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { FileText, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export const Route = createFileRoute("/admin/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const { students, classes, attendance, grades, payments } = useApp();

  const totalStudents = students.length;
  const paid = students.filter((s) => s.feeStatus === "paid").length;
  const collectionRate = totalStudents ? Math.round((paid / totalStudents) * 100) : 0;

  const attendanceByClass = classes.map((c) => {
    const sessions = attendance.filter((a) => a.classId === c.id);
    const totalEntries = sessions.reduce((acc, s) => acc + s.records.length, 0);
    const presentEntries = sessions.reduce((acc, s) => acc + s.records.filter((r) => r.present).length, 0);
    const rate = totalEntries ? Math.round((presentEntries / totalEntries) * 100) : 0;
    return { turma: c.name, frequencia: rate, estudantes: students.filter((s) => s.classId === c.id).length };
  });

  const gradesByClass = classes.map((c) => {
    const classGrades = grades.filter((g) => g.classId === c.id);
    const avg = classGrades.length ? (classGrades.reduce((acc, g) => acc + g.value, 0) / classGrades.length).toFixed(1) : "—";
    return { turma: c.name, media: parseFloat(avg) || 0 };
  });

  const reports = [
    { title: "Relatório de Frequência", desc: "Resumo de frequência por turma e disciplina", icon: FileText },
    { title: "Relatório de Notas", desc: "Resultados e médias por turma e período", icon: FileText },
    { title: "Relatório Financeiro", desc: "Estado de pagamentos e cobrança de propinas", icon: FileText },
    { title: "Relatório de Matrículas", desc: "Lista completa de estudantes matriculados", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Relatórios</h1>
        <p className="text-sm text-muted-foreground">Relatórios e análises da escola</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total de Estudantes", value: totalStudents },
          { label: "Taxa de Cobrança", value: `${collectionRate}%` },
          { label: "Turmas Activas", value: classes.length },
          { label: "Avaliações Registadas", value: grades.length },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 text-center">
            <p className="text-3xl font-bold text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Frequência por Turma (%)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendanceByClass}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="turma" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => [`${v}%`, "Frequência"]} />
              <Bar dataKey="frequencia" fill="oklch(0.65 0.16 155)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Média de Notas por Turma</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gradesByClass}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="turma" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 20]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => [`${v} valores`, "Média"]} />
              <Bar dataKey="media" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-base font-semibold">Gerar Relatórios</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {reports.map((r) => (
            <div key={r.title} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <r.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{r.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{r.desc}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                    <Printer className="h-3.5 w-3.5" /> Imprimir
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                    <Download className="h-3.5 w-3.5" /> Exportar PDF
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
