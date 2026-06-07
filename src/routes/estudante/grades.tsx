import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import type { GradeType } from "@/lib/types";

export const Route = createFileRoute("/estudante/grades")({
  component: StudentGradesPage,
});

const typeLabel: Record<GradeType, string> = { teste: "Teste", exame: "Exame", trabalho: "Trabalho", projecto: "Projecto" };
const typeClass: Record<GradeType, string> = {
  teste: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  exame: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  trabalho: "bg-green-500/15 text-green-600 dark:text-green-400",
  projecto: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
};

function StudentGradesPage() {
  const { grades, subjects } = useApp();
  const user = getUser();
  const studentId = user?.id ?? "EST-2025-0142";

  const [semFilter, setSemFilter] = useState("all");
  const [subjFilter, setSubjFilter] = useState("all");

  const myGrades = grades.filter((g) => g.studentId === studentId);
  const filtered = myGrades.filter((g) => {
    const matchSem = semFilter === "all" || g.semester.toString() === semFilter;
    const matchSubj = subjFilter === "all" || g.subjectId === subjFilter;
    return matchSem && matchSubj;
  });
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  // Average per subject
  const mySubjectIds = [...new Set(myGrades.map((g) => g.subjectId))];
  const subjectAverages = mySubjectIds.map((sid) => {
    const sg = myGrades.filter((g) => g.subjectId === sid);
    const avg = sg.reduce((a, g) => a + g.value, 0) / sg.length;
    const sub = subjects.find((s) => s.id === sid);
    return { id: sid, name: sub?.name ?? sid, avg: parseFloat(avg.toFixed(1)), count: sg.length };
  });

  const overall = myGrades.length
    ? (myGrades.reduce((a, g) => a + g.value, 0) / myGrades.length).toFixed(1)
    : "—";

  const getValueColor = (v: number) =>
    v >= 14 ? "text-success" : v >= 10 ? "text-warning-foreground" : "text-destructive";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meus Resultados</h1>
        <p className="text-sm text-muted-foreground">Histórico de avaliações e médias</p>
      </div>

      {/* Subject averages */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Médias por Disciplina</h2>
          <span className="text-sm text-muted-foreground">Média geral: <span className="font-bold text-primary">{overall}</span></span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {subjectAverages.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl bg-accent/50 px-4 py-3">
              <div>
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.count} avaliação(ões)</p>
              </div>
              <span className={`text-xl font-bold ${getValueColor(s.avg)}`}>{s.avg}</span>
            </div>
          ))}
          {subjectAverages.length === 0 && (
            <p className="col-span-3 text-sm text-muted-foreground">Sem avaliações registadas</p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring">
          <option value="all">Todos os semestres</option>
          <option value="1">1º Semestre</option>
          <option value="2">2º Semestre</option>
        </select>
        <select value={subjFilter} onChange={(e) => setSubjFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring">
          <option value="all">Todas as disciplinas</option>
          {subjects.filter((s) => mySubjectIds.includes(s.id)).map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Disciplina</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Nota</th>
                <th className="px-4 py-3 font-medium">Semestre</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Sem avaliações para esta selecção</td></tr>
              )}
              {sorted.map((g) => {
                const sub = subjects.find((s) => s.id === g.subjectId);
                return (
                  <tr key={g.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{sub?.name ?? g.subjectId}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${typeClass[g.type]}`}>{typeLabel[g.type]}</span>
                    </td>
                    <td className={`px-4 py-3 text-lg font-bold ${getValueColor(g.value)}`}>{g.value}</td>
                    <td className="px-4 py-3 text-muted-foreground">{g.semester}º</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(g.date).toLocaleDateString("pt-MZ")}</td>
                    <td className="px-4 py-3 text-muted-foreground">{g.description ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
