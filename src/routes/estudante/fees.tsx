import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Wallet, CheckCircle, Clock, AlertTriangle, Smartphone, X } from "lucide-react";
import type { FeeStatus } from "@/lib/types";

export const Route = createFileRoute("/estudante/fees")({
  component: StudentFeesPage,
});

const statusIcon = { paid: CheckCircle, pending: Clock, overdue: AlertTriangle };
const statusColor = {
  paid: "text-success",
  pending: "text-warning-foreground",
  overdue: "text-destructive",
};
const statusBadge: Record<FeeStatus, string> = {
  paid: "bg-success/15 text-success",
  pending: "bg-warning/20 text-warning-foreground",
  overdue: "bg-destructive/15 text-destructive",
};
const statusLabel: Record<FeeStatus, string> = { paid: "Pago", pending: "Pendente", overdue: "Atrasado" };

function StudentFeesPage() {
  const { students, payments } = useApp();
  const user = getUser();
  const studentId = user?.id ?? "EST-2025-0142";

  const student = students.find((s) => s.id === studentId);
  const myPayments = [...payments.filter((p) => p.studentId === studentId)].sort((a, b) => b.date.localeCompare(a.date));

  const paidTotal = myPayments.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0);
  const overdueTotal = myPayments.filter((p) => p.status === "overdue").reduce((a, p) => a + p.amount, 0);
  const pendingTotal = myPayments.filter((p) => p.status === "pending").reduce((a, p) => a + p.amount, 0);

  const [showMpesa, setShowMpesa] = useState(false);
  const [phone, setPhone] = useState("");
  const [mpesaDone, setMpesaDone] = useState(false);

  const handleMpesa = () => {
    if (!phone.trim()) return;
    setMpesaDone(true);
    setTimeout(() => { setShowMpesa(false); setMpesaDone(false); setPhone(""); }, 2000);
  };

  const StatusIcon = statusIcon[student?.feeStatus ?? "pending"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Minhas Propinas</h1>
        <p className="text-sm text-muted-foreground">Estado e histórico de pagamentos</p>
      </div>

      {/* Current status card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
              student?.feeStatus === "paid" ? "bg-success/15" :
              student?.feeStatus === "pending" ? "bg-warning/15" : "bg-destructive/15"
            }`}>
              <StatusIcon className={`h-8 w-8 ${statusColor[student?.feeStatus ?? "pending"]}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estado actual</p>
              <p className={`text-2xl font-bold ${statusColor[student?.feeStatus ?? "pending"]}`}>
                {statusLabel[student?.feeStatus ?? "pending"]}
              </p>
              <p className="text-sm text-muted-foreground">Propina mensal: {student?.monthlyFee?.toLocaleString("pt-MZ")} MT</p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            {student?.feeBalance && student.feeBalance > 0 ? (
              <>
                <p className="text-sm text-muted-foreground">Valor em dívida</p>
                <p className="text-3xl font-bold text-destructive">{student.feeBalance.toLocaleString("pt-MZ")} MT</p>
                <Button onClick={() => setShowMpesa(true)} className="gap-2 bg-green-500 hover:bg-green-600 text-white">
                  <Smartphone className="h-4 w-4" /> Pagar com M-Pesa
                </Button>
              </>
            ) : (
              <p className="text-sm font-medium text-success">Propinas em dia ✓</p>
            )}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 text-center">
          <p className="text-2xl font-bold text-success">{paidTotal.toLocaleString("pt-MZ")} MT</p>
          <p className="mt-1 text-sm text-muted-foreground">Total Pago</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 text-center">
          <p className="text-2xl font-bold text-warning-foreground">{pendingTotal.toLocaleString("pt-MZ")} MT</p>
          <p className="mt-1 text-sm text-muted-foreground">Pendente</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 text-center">
          <p className="text-2xl font-bold text-destructive">{overdueTotal.toLocaleString("pt-MZ")} MT</p>
          <p className="mt-1 text-sm text-muted-foreground">Em Atraso</p>
        </div>
      </div>

      {/* Payment history */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold">Histórico de Pagamentos</h2>
        </div>
        <div className="divide-y divide-border">
          {myPayments.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">Sem histórico de pagamentos</p>
          )}
          {myPayments.map((p) => {
            const Icon = statusIcon[p.status];
            return (
              <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-accent/40">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  p.status === "paid" ? "bg-success/15" : p.status === "pending" ? "bg-warning/15" : "bg-destructive/15"
                }`}>
                  <Icon className={`h-5 w-5 ${statusColor[p.status]}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Propina de {p.month}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.method}{p.reference ? ` · ${p.reference}` : ""} · {new Date(p.date).toLocaleDateString("pt-MZ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{p.amount.toLocaleString("pt-MZ")} MT</p>
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge[p.status]}`}>
                    {statusLabel[p.status]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* M-Pesa dialog */}
      {showMpesa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500">
                  <Smartphone className="h-4 w-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold">Pagar com M-Pesa</h2>
              </div>
              <button onClick={() => setShowMpesa(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>

            {mpesaDone ? (
              <div className="py-6 text-center">
                <CheckCircle className="mx-auto h-12 w-12 text-success" />
                <p className="mt-3 font-semibold text-success">Pedido enviado!</p>
                <p className="mt-1 text-sm text-muted-foreground">Confirme o pagamento no seu telemóvel.</p>
              </div>
            ) : (
              <>
                <div className="mb-4 rounded-xl bg-muted/50 p-4 text-sm">
                  <p className="font-medium">Valor a pagar</p>
                  <p className="text-2xl font-bold text-primary">{(student?.feeBalance ?? 0).toLocaleString("pt-MZ")} MT</p>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Número M-Pesa</label>
                  <input
                    type="tel" value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+258 8X XXX XXXX"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div className="mt-6 flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setShowMpesa(false)}>Cancelar</Button>
                  <Button className="flex-1 bg-green-500 hover:bg-green-600 text-white" onClick={handleMpesa} disabled={!phone.trim()}>
                    Pagar
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
