import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { Student, FeeStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";

export const Route = createFileRoute("/admin/students")({
  component: StudentsPage,
});

const feeStatusLabel: Record<FeeStatus, string> = { paid: "Pago", pending: "Pendente", overdue: "Atrasado" };
const feeStatusClass: Record<FeeStatus, string> = {
  paid: "bg-success/15 text-success",
  pending: "bg-warning/20 text-warning-foreground",
  overdue: "bg-destructive/15 text-destructive",
};

const EMPTY: Omit<Student, "id"> = {
  name: "", email: "", phone: "", classId: "12A",
  enrollmentDate: new Date().toISOString().slice(0, 10),
  feeStatus: "pending", monthlyFee: 3500, feeBalance: 3500,
};

function StudentsPage() {
  const { students, classes, addStudent, updateStudent, deleteStudent } = useApp();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Student | null>(null);
  const [form, setForm] = useState<Omit<Student, "id">>(EMPTY);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchC = classFilter === "all" || s.classId === classFilter;
    const matchS = statusFilter === "all" || s.feeStatus === statusFilter;
    return matchQ && matchC && matchS;
  });

  const openAdd = () => { setForm(EMPTY); setDialog("add"); };
  const openEdit = (s: Student) => { setSelected(s); setForm({ name: s.name, email: s.email, phone: s.phone, classId: s.classId, enrollmentDate: s.enrollmentDate, feeStatus: s.feeStatus, monthlyFee: s.monthlyFee, feeBalance: s.feeBalance }); setDialog("edit"); };
  const openDelete = (s: Student) => { setSelected(s); setDialog("delete"); };
  const close = () => { setDialog(null); setSelected(null); };

  const handleSave = () => {
    if (dialog === "add") addStudent(form);
    else if (dialog === "edit" && selected) updateStudent(selected.id, form);
    close();
  };

  const handleDelete = () => {
    if (selected) deleteStudent(selected.id);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estudantes</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} de {students.length} estudantes</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Adicionar Estudante
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search" placeholder="Pesquisar por nome ou matrícula..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </div>
        <select
          value={classFilter} onChange={(e) => setClassFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring"
        >
          <option value="all">Todas as turmas</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring"
        >
          <option value="all">Todos os estados</option>
          <option value="paid">Pago</option>
          <option value="pending">Pendente</option>
          <option value="overdue">Atrasado</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Matrícula</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Turma</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Propina</th>
                <th className="px-4 py-3 font-medium">Saldo</th>
                <th className="px-4 py-3 font-medium">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Nenhum estudante encontrado</td></tr>
              )}
              {filtered.map((s) => {
                const cls = classes.find((c) => c.id === s.classId);
                return (
                  <tr key={s.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.id}</td>
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium">{cls?.name ?? s.classId}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${feeStatusClass[s.feeStatus]}`}>
                        {feeStatusLabel[s.feeStatus]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{s.feeBalance.toLocaleString("pt-MZ")} MT</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(s)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => openDelete(s)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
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

      {/* Add / Edit dialog */}
      {(dialog === "add" || dialog === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{dialog === "add" ? "Adicionar Estudante" : "Editar Estudante"}</h2>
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
              <div>
                <label className="mb-1 block text-sm font-medium">Turma</label>
                <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Data de matrícula</label>
                <input type="date" value={form.enrollmentDate} onChange={(e) => setForm({ ...form, enrollmentDate: e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Propina mensal (MT)</label>
                <input type="number" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: +e.target.value })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Estado da propina</label>
                <select value={form.feeStatus} onChange={(e) => setForm({ ...form, feeStatus: e.target.value as FeeStatus })}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
                  <option value="paid">Pago</option>
                  <option value="pending">Pendente</option>
                  <option value="overdue">Atrasado</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={close}>Cancelar</Button>
              <Button onClick={handleSave} disabled={!form.name.trim()}>{dialog === "add" ? "Adicionar" : "Guardar"}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete dialog */}
      {dialog === "delete" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Remover estudante</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem a certeza que deseja remover <span className="font-medium text-foreground">{selected.name}</span>? Esta acção não pode ser desfeita.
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
