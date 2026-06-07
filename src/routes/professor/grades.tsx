import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import type { Grade, GradeType } from "@/lib/types";

export const Route = createFileRoute("/professor/grades")({
  component: GradesPage,
});

const typeLabel: Record<GradeType, string> = { teste: "Teste", exame: "Exame", trabalho: "Trabalho", projecto: "Projecto" };
const typeClass: Record<GradeType, string> = {
  teste: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  exame: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  trabalho: "bg-green-500/15 text-green-600 dark:text-green-400",
  projecto: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
};

const EMPTY = {
  studentId: "", classId: "", subjectId: "", value: 0, type: "teste" as GradeType,
  semester: 1 as 1 | 2, date: new Date().toISOString().slice(0, 10), description: "",
};

function GradesPage() {
  const { classes, students, subjects, grades, addGrade, updateGrade, deleteGrade } = useApp();
  const user = getUser();
  const teacherId = user?.id ?? "PROF-118";

  const myClasses = classes.filter((c) => c.directorId === teacherId);
  const [selectedClass, setSelectedClass] = useState(myClasses[0]?.id ?? "");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Grade | null>(null);
  const [form, setForm] = useState({ ...EMPTY, classId: selectedClass });

  const cls = classes.find((c) => c.id === selectedClass);
  const classStudents = students.filter((s) => s.classId === selectedClass);
  const availableSubjects = cls ? subjects.filter((s) => cls.subjectIds.includes(s.id)) : [];

  const filteredGrades = grades.filter((g) =>
    g.classId === selectedClass &&
    g.teacherId === teacherId &&
    (selectedSubject === "" || g.subjectId === selectedSubject)
  );

  const openAdd = () => {
    setForm({ ...EMPTY, classId: selectedClass, subjectId: selectedSubject, teacherId });
    setDialog("add");
  };

  const openEdit = (g: Grade) => {
    setSelected(g);
    setForm({ studentId: g.studentId, classId: g.classId, subjectId: g.subjectId, value: g.value, type: g.type, semester: g.semester, date: g.date, description: g.description ?? "" });
    setDialog("edit");
  };

  const openDelete = (g: Grade) => { setSelected(g); setDialog("delete"); };
  const close = () => { setDialog(null); setSelected(null); };

  const handleSave = () => {
    const data = { ...form, teacherId };
    if (dialog === "add") addGrade(data as Omit<Grade, "id">);
    else if (dialog === "edit" && selected) updateGrade(selected.id, data);
    close();
  };

  const handleDelete = () => {
    if (selected) deleteGrade(selected.id);
    close();
  };

  const getValueColor = (v: number) =>
    v >= 14 ? "text-success" : v >= 10 ? "text-warning-foreground" : "text-destructive";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Avaliações</h1>
          <p className="text-sm text-muted-foreground">Lançamento e gestão de notas</p>
        </div>
        <Button onClick={openAdd} disabled={!selectedClass} className="gap-2">
          <Plus className="h-4 w-4" /> Lançar Nota
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedSubject(""); }}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring">
          <option value="">Seleccionar turma</option>
          {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}
          disabled={!selectedClass}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring disabled:opacity-50">
          <option value="">Todas as disciplinas</option>
          {availableSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Estudante</th>
                <th className="px-4 py-3 font-medium">Disciplina</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Nota</th>
                <th className="px-4 py-3 font-medium">Semestre</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredGrades.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                  {selectedClass ? "Nenhuma avaliação registada para esta selecção" : "Seleccione uma turma para ver as avaliações"}
                </td></tr>
              )}
              {filteredGrades.map((g) => {
                const student = students.find((s) => s.id === g.studentId);
                const subject = subjects.find((s) => s.id === g.subjectId);
                return (
                  <tr key={g.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{student?.name ?? g.studentId}</td>
                    <td className="px-4 py-3 text-muted-foreground">{subject?.name ?? g.subjectId}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${typeClass[g.type]}`}>{typeLabel[g.type]}</span>
                    </td>
                    <td className={`px-4 py-3 text-lg font-bold ${getValueColor(g.value)}`}>{g.value}</td>
                    <td className="px-4 py-3 text-muted-foreground">{g.semester}º</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(g.date).toLocaleDateString("pt-MZ")}</td>
                    <td className="px-4 py-3 text-muted-foreground">{g.description ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(g)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => openDelete(g)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {(dialog === "add" || dialog === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{dialog === "add" ? "Lançar Nota" : "Editar Nota"}</h2>
              <button onClick={close} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">Estudante</label>
                <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  <option value="">Seleccionar estudante</option>
                  {classStudents.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Disciplina</label>
                <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  <option value="">Seleccionar disciplina</option>
                  {availableSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Tipo de avaliação</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as GradeType })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  {Object.entries(typeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Nota (0–20)</label>
                <input type="number" min={0} max={20} value={form.value}
                  onChange={(e) => setForm({ ...form, value: Math.min(20, Math.max(0, +e.target.value)) })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Semestre</label>
                <select value={form.semester} onChange={(e) => setForm({ ...form, semester: +e.target.value as 1 | 2 })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  <option value={1}>1º Semestre</option>
                  <option value={2}>2º Semestre</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Data</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">Descrição (opcional)</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ex: Teste 1, Exame Final..."
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={close}>Cancelar</Button>
              <Button onClick={handleSave} disabled={!form.studentId || !form.subjectId}>{dialog === "add" ? "Lançar" : "Guardar"}</Button>
            </div>
          </div>
        </div>
      )}

      {dialog === "delete" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Remover avaliação</h2>
            <p className="mt-2 text-sm text-muted-foreground">Tem a certeza que deseja remover esta avaliação?</p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={close}>Cancelar</Button>
              <Button variant="destructive" onClick={handleDelete}>Remover</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
