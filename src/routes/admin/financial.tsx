import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { FeeStatus } from "@/lib/types";
import { StatCard } from "@/components/StatCard";
import { Wallet, TrendingUp, AlertTriangle, CheckCircle, Search } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export const Route = createFileRoute("/admin/financial")({
  component: FinancialPage,
});

const statusBadge: Record<FeeStatus, string> = {
  paid: "bg-success/15 text-success",
  pending: "bg-warning/20 text-warning-foreground",
  overdue: "bg-destructive/15 text-destructive",
};
const statusLabel: Record<FeeStatus, string> = { paid: "Pago", pending: "Pendente", overdue: "Atrasado" };
const methodIcon: Record<string, string> = { "M-Pesa": "📱", "Banco": "🏦", "Numerário": "💵" };

const monthlyData = [
  { mes: "Jan", valor: 38500 }, { mes: "Fev", valor: 41200 }, { mes: "Mar", valor: 39800 },
  { mes: "Abr", valor: 43500 }, { mes: "Mai", valor: 40100 }, { mes: "Jun", valor: 44200 },
];

function FinancialPage() {
  const { payments, students, updatePaymentStatus } = useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const paid = payments.filter((p) => p.status === "paid");
  const pending = payments.filter((p) => p.status === "pending");
  const overdue = payments.filter((p) => p.status === "overdue");
  const totalCollected = paid.reduce((acc, p) => acc + p.amount, 0);
  const totalPending = pending.reduce((acc, p) => acc + p.amount, 0);
  const totalOverdue = overdue.reduce((acc, p) => acc + p.amount, 0);

  const filtered = payments.filter((p) => {
    const student = students.find((s) => s.id === p.studentId);
    const q = search.toLowerCase();
    const matchQ = !q || student?.name.toLowerCase().includes(q) || p.reference?.toLowerCase().includes(q) || false;
    const matchS = statusFilter === "all" || p.status === statusFilter;
    const matchM = methodFilter === "all" || p.method === methodFilter;
    return matchQ && matchS && matchM;
  });

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Financeiro</h1>
        <p className="text-sm text-muted-foreground">Gestão de propinas e pagamentos</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CheckCircle} label="Total Cobrado" value={`${(totalCollected / 1000).toFixed(0)}k MT`} sub={`${paid.length} pagamentos`} variant="success" />
        <StatCard icon={TrendingUp} label="Pendente" value={`${(totalPending / 1000).toFixed(0)}k MT`} sub={`${pending.length} pagamentos`} variant="warning" />
        <StatCard icon={AlertTriangle} label="Em Atraso" value={`${(totalOverdue / 1000).toFixed(0)}k MT`} sub={`${overdue.length} pagamentos`} variant="primary" />
        <StatCard icon={Wallet} label="Total em Falta" value={`${((totalPending + totalOverdue) / 1000).toFixed(0)}k MT`} sub="Pendente + Atraso" variant="muted" />
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 text-base font-semibold">Cobrança Mensal (MT)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={(v: number) => [`${v.toLocaleString("pt-MZ")} MT`, "Valor"]} />
            <Bar dataKey="valor" fill="var(--primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" placeholder="Pesquisar por estudante ou referência..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring">
          <option value="all">Todos os estados</option>
          <option value="paid">Pago</option>
          <option value="pending">Pendente</option>
          <option value="overdue">Atrasado</option>
        </select>
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-ring">
          <option value="all">Todos os métodos</option>
          <option value="M-Pesa">M-Pesa</option>
          <option value="Banco">Banco</option>
          <option value="Numerário">Numerário</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Estudante</th>
                <th className="px-4 py-3 font-medium">Mês</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Método</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Referência</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Nenhum pagamento encontrado</td></tr>
              )}
              {sorted.map((p) => {
                const student = students.find((s) => s.id === p.studentId);
                return (
                  <tr key={p.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{student?.name ?? p.studentId}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.month}</td>
                    <td className="px-4 py-3 font-medium">{p.amount.toLocaleString("pt-MZ")} MT</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        {methodIcon[p.method]} {p.method}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(p.date).toLocaleDateString("pt-MZ")}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.reference ?? "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        value={p.status}
                        onChange={(e) => updatePaymentStatus(p.id, e.target.value as FeeStatus)}
                        className={`rounded-full px-2 py-0.5 text-xs font-medium border-0 outline-none cursor-pointer ${statusBadge[p.status]}`}
                      >
                        <option value="paid">Pago</option>
                        <option value="pending">Pendente</option>
                        <option value="overdue">Atrasado</option>
                      </select>
                    </td>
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
