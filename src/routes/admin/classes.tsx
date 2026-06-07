import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { ClassRoom } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export const Route = createFileRoute("/admin/classes")({
  component: ClassesPage,
});

const EMPTY: Omit<ClassRoom, "id"> = {
  name: "", grade: "", section: "", directorId: "", subjectIds: [],
};

function ClassesPage() {
  const { classes, teachers, students, subjects, addClass, updateClass, deleteClass } = useApp();
  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<ClassRoom | null>(null);
  const [form, setForm] = useState<Omit<ClassRoom, "id">>(EMPTY);

  const openAdd = () => { setForm(EMPTY); setDialog("add"); };
  const openEdit = (c: ClassRoom) => {
    setSelected(c);
    setForm({ name: c.name, grade: c.grade, section: c.section, directorId: c.directorId, subjectIds: [...c.subjectIds] });
    setDialog("edit");
  };
  const openDelete = (c: ClassRoom) => { setSelected(c); setDialog("delete"); };
  const close = () => { setDialog(null); setSelected(null); };

  const toggleSubject = (id: string) => {
    setForm((f) => ({ ...f, subjectIds: f.subjectIds.includes(id) ? f.subjectIds.filter((s) => s !== id) : [...f.subjectIds, id] }));
  };

  const handleSave = () => {
    const name = `${form.grade}ª ${form.section}`;
    if (dialog === "add") addClass({ ...form, name });
    else if (dialog === "edit" && selected) updateClass(selected.id, { ...form, name });
    close();
  };

  const handleDelete = () => {
    if (selected) deleteClass(selected.id);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Turmas</h1>
          <p className="text-sm text-muted-foreground">{classes.length} turmas activas</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Adicionar Turma
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {classes.map((c) => {
          const director = teachers.find((t) => t.id === c.directorId);
          const studentCount = students.filter((s) => s.classId === c.id).length;
          return (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xl font-bold">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{studentCount} estudantes</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => openDelete(c)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Director de turma:</span>
                  <span className="font-medium">{director?.name ?? "—"}</span>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">Disciplinas</p>
                  <div className="flex flex-wrap gap-1">
                    {c.subjectIds.map((sid) => {
                      const s = subjects.find((x) => x.id === sid);
                      return s ? <span key={sid} className="rounded-md bg-accent px-1.5 py-0.5 text-xs">{s.name}</span> : null;
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(dialog === "add" || dialog === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{dialog === "add" ? "Adicionar Turma" : "Editar Turma"}</h2>
              <button onClick={close} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Ano (ex: 10, 11, 12)</label>
                <input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Secção (ex: A, B, C)</label>
                <input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">Director de turma</label>
                <select value={form.directorId} onChange={(e) => setForm({ ...form, directorId: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  <option value="">Seleccionar professor</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium">Disciplinas</label>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <button key={s.id} type="button" onClick={() => toggleSubject(s.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${form.subjectIds.includes(s.id) ? "bg-primary text-primary-foreground" : "border border-border bg-background hover:bg-accent"}`}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={close}>Cancelar</Button>
              <Button onClick={handleSave} disabled={!form.grade.trim() || !form.section.trim()}>{dialog === "add" ? "Adicionar" : "Guardar"}</Button>
            </div>
          </div>
        </div>
      )}

      {dialog === "delete" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Remover turma</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem a certeza que deseja remover a turma <span className="font-medium text-foreground">{selected.name}</span>?
            </p>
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
