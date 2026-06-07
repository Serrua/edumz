import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Save, School, Calendar, Wallet } from "lucide-react";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const [school, setSchool] = useState({
    name: "Escola Secundária de Maputo",
    address: "Av. 24 de Julho, Maputo, Moçambique",
    phone: "+258 21 123 456",
    email: "geral@escola.mz",
    director: "Dr. Manuel Chissano",
  });
  const [academic, setAcademic] = useState({
    year: "2025",
    startDate: "2025-01-15",
    endDate: "2025-12-05",
    semester1End: "2025-06-30",
    semester2Start: "2025-07-15",
  });
  const [fees, setFees] = useState({
    grade10: "3000",
    grade11: "3200",
    grade12: "3500",
    lateFee: "500",
    dueDay: "5",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Definições</h1>
        <p className="text-sm text-muted-foreground">Configuração geral da escola</p>
      </div>

      {/* School info */}
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <School className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Informações da Escola</h2>
        </div>
        {[
          { label: "Nome da escola", key: "name" as const },
          { label: "Endereço", key: "address" as const },
          { label: "Telefone", key: "phone" as const },
          { label: "Email", key: "email" as const },
          { label: "Director", key: "director" as const },
        ].map(({ label, key }) => (
          <div key={key}>
            <label className="mb-1 block text-sm font-medium">{label}</label>
            <input value={school[key]} onChange={(e) => setSchool({ ...school, [key]: e.target.value })}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
          </div>
        ))}
      </section>

      {/* Academic year */}
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Ano Lectivo</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "Ano", key: "year" as const, type: "text" },
            { label: "Início do ano", key: "startDate" as const, type: "date" },
            { label: "Fim do ano", key: "endDate" as const, type: "date" },
            { label: "Fim do 1º semestre", key: "semester1End" as const, type: "date" },
            { label: "Início do 2º semestre", key: "semester2Start" as const, type: "date" },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="mb-1 block text-sm font-medium">{label}</label>
              <input type={type} value={academic[key]} onChange={(e) => setAcademic({ ...academic, [key]: e.target.value })}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
          ))}
        </div>
      </section>

      {/* Fees */}
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Wallet className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Propinas (MT)</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "10ª classe", key: "grade10" as const },
            { label: "11ª classe", key: "grade11" as const },
            { label: "12ª classe", key: "grade12" as const },
            { label: "Multa por atraso", key: "lateFee" as const },
            { label: "Dia de vencimento", key: "dueDay" as const },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="mb-1 block text-sm font-medium">{label}</label>
              <input type="number" value={fees[key]} onChange={(e) => setFees({ ...fees, [key]: e.target.value })}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" /> Guardar Alterações
        </Button>
        {saved && <p className="text-sm text-success">Guardado com sucesso!</p>}
      </div>
    </div>
  );
}
