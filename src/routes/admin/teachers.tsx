import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { Teacher } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";

export const Route = createFileRoute("/admin/teachers")({
  component: TeachersPage,
});

const EMPTY: Omit<Teacher, "id"> = {
  name: "", email: "", phone: "", subjectIds: [], classIds: [],
};

function TeachersPage() {
  const { teachers, subjects, classes, addTeacher, updateTeacher, deleteTeacher } = useApp();
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Teacher | null>(null);
  const [form, setForm] = useState<Omit<Teacher, "id">>(EMPTY);

  const filtered = teachers.filter((t) => {
    const q = search.toLowerCase();
    return !q || t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q);
  });

  const openAdd = () => { setForm(EMPTY); setDialog("add"); };
  const openEdit = (t: Teacher) => {
    setSelected(t);
    setForm({ name: t.name, email: t.email, phone: t.phone, subjectIds: [...t.subjectIds], classIds: [...t.classIds] });
    setDialog("edit");
  };
  const openDelete = (t: Teacher) => { setSelected(t); setDialog("delete"); };
  const close = () => { setDialog(null); setSelected(null); };

  const toggleSubject = (id: string) => {
    setForm((f) => ({ ...f, subjectIds: f.subjectIds.includes(id) ? f.subjectIds.filter((s) => s !== id) : [...f.subjectIds, id] }));
  };

  const handleSave = () => {
    if (dialog === "add") addTeacher(form);
    else if (dialog === "edit" && selected) updateTeacher(selected.id, form);
    close();
  };

  const handleDelete = () => {
    if (selected) deleteTeacher(selected.id);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Professores</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} de {teachers.length} professores</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Adicionar Professor
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search" placeholder="Pesquisar professores..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Disciplinas</th>
                <th className="px-4 py-3 font-medium">Turmas</th>
                <th className="px-4 py-3 font-medium">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nenhum professor encontrado</td></tr>
              )}
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{t.id}</td>
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {t.subjectIds.map((sid) => {
                        const s = subjects.find((x) => x.id === sid);
                        return s ? <span key={sid} className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">{s.name}</span> : null;
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {t.classIds.map((cid) => {
                        const c = classes.find((x) => x.id === cid);
                        return c ? <span key={cid} className="rounded-md bg-accent px-1.5 py-0.5 text-xs font-medium">{c.name}</span> : null;
                      })}
                      {t.classIds.length === 0 && <span className="text-muted-foreground">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(t)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => openDelete(t)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(dialog === "add" || dialog === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{dialog === "add" ? "Adicionar Professor" : "Editar Professor"}</h2>
              <button onClick={close} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">Nome completo</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Telefone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium">Disciplinas</label>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <button
                      key={s.id} type="button"
                      onClick={() => toggleSubject(s.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${form.subjectIds.includes(s.id) ? "bg-primary text-primary-foreground" : "border border-border bg-background hover:bg-accent"}`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={close}>Cancelar</Button>
              <Button onClick={handleSave} disabled={!form.name.trim()}>{dialog === "add" ? "Adicionar" : "Guardar"}</Button>
            </div>
          </div>
        </div>
      )}

      {dialog === "delete" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Remover professor</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem a certeza que deseja remover <span className="font-medium text-foreground">{selected.name}</span>?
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
