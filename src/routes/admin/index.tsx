import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { StatCard } from "@/components/StatCard";
import { GraduationCap, Users, Wallet, School, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const enrollData = [
  { mes: "Jan", estudantes: 1180 },
  { mes: "Fev", estudantes: 1210 },
  { mes: "Mar", estudantes: 1245 },
  { mes: "Abr", estudantes: 1268 },
  { mes: "Mai", estudantes: 1284 },
  { mes: "Jun", estudantes: 1302 },
];

const feeColors: Record<string, string> = {
  Pagas: "oklch(0.65 0.16 155)",
  Pendentes: "oklch(0.78 0.16 75)",
  Atrasadas: "oklch(0.6 0.22 25)",
};

const statusBadge: Record<string, string> = {
  paid: "bg-success/15 text-success",
  pending: "bg-warning/20 text-warning-foreground",
  overdue: "bg-destructive/15 text-destructive",
};
const statusLabel: Record<string, string> = {
  paid: "Pago",
  pending: "Pendente",
  overdue: "Atrasado",
};

function AdminDashboard() {
  const { students, teachers, classes, payments } = useApp();

  const paid = students.filter((s) => s.feeStatus === "paid").length;
  const pending = students.filter((s) => s.feeStatus === "pending").length;
  const overdue = students.filter((s) => s.feeStatus === "overdue").length;
  const total = students.length;
  const collectionRate = total ? Math.round((paid / total) * 100) : 0;

  const feeData = [
    { name: "Pagas", value: paid },
    { name: "Pendentes", value: pending },
    { name: "Atrasadas", value: overdue },
  ];

  const recentPayments = [...payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Painel do Diretor</h1>
        <p className="text-sm text-muted-foreground">Visão geral da escola — {new Date().toLocaleDateString("pt-MZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Total de Estudantes" value={students.length.toString()} sub="Matriculados este ano" variant="primary" />
        <StatCard icon={Users} label="Professores" value={teachers.length.toString()} sub={`${classes.length} turmas activas`} variant="muted" />
        <StatCard icon={Wallet} label="Propinas em Dia" value={`${collectionRate}%`} sub={`${paid} de ${total} estudantes`} variant="success" />
        <StatCard icon={School} label="Turmas" value={classes.length.toString()} sub="Este ano lectivo" variant="warning" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Evolução de Matrículas</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={enrollData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[1100, 1400]} />
              <Tooltip />
              <Line type="monotone" dataKey="estudantes" stroke="var(--primary)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-base font-semibold">Estado das Propinas</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={feeData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {feeData.map((entry) => (
                  <Cell key={entry.name} fill={feeColors[entry.name]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Pagamentos Recentes</h2>
          <span className="text-xs text-muted-foreground">Últimos 5 registos</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Estudante</th>
                <th className="pb-2 font-medium">Mês</th>
                <th className="pb-2 font-medium">Valor</th>
                <th className="pb-2 font-medium">Método</th>
                <th className="pb-2 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentPayments.map((p) => {
                const student = students.find((s) => s.id === p.studentId);
                return (
                  <tr key={p.id} className="hover:bg-accent/40">
                    <td className="py-2.5 font-medium">{student?.name ?? p.studentId}</td>
                    <td className="py-2.5 text-muted-foreground">{p.month}</td>
                    <td className="py-2.5">{p.amount.toLocaleString("pt-MZ")} MT</td>
                    <td className="py-2.5 text-muted-foreground">{p.method}</td>
                    <td className="py-2.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge[p.status]}`}>
                        {statusLabel[p.status]}
                      </span>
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
