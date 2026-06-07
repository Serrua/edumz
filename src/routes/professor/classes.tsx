import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { Users, ChevronDown, ChevronUp } from "lucide-react";

export const Route = createFileRoute("/professor/classes")({
  component: ProfessorClassesPage,
});

function ProfessorClassesPage() {
  const { classes, students, subjects } = useApp();
  const user = getUser();
  const teacherId = user?.id ?? "PROF-118";

  const myClasses = classes.filter((c) => c.directorId === teacherId);
  const [openClass, setOpenClass] = useState<string | null>(myClasses[0]?.id ?? null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Minhas Turmas</h1>
        <p className="text-sm text-muted-foreground">{myClasses.length} turma(s) sob a sua direcção</p>
      </div>

      {myClasses.length === 0 && (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
          Não tem nenhuma turma atribuída.
        </div>
      )}

      <div className="space-y-4">
        {myClasses.map((c) => {
          const classStudents = students.filter((s) => s.classId === c.id);
          const isOpen = openClass === c.id;

          return (
            <div key={c.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <button
                onClick={() => setOpenClass(isOpen ? null : c.id)}
                className="flex w-full items-center justify-between px-5 py-4 hover:bg-accent/40"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold">
                    {c.name}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{classStudents.length} estudantes · {c.subjectIds.length} disciplinas</p>
                  </div>
                </div>
                {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>

              {isOpen && (
                <div className="border-t border-border p-5">
                  <div className="mb-4 flex flex-wrap gap-1">
                    {c.subjectIds.map((sid) => {
                      const s = subjects.find((x) => x.id === sid);
                      return s ? (
                        <span key={sid} className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{s.name}</span>
                      ) : null;
                    })}
                  </div>

                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <Users className="h-4 w-4" /> Lista de Estudantes
                  </h3>
                  <div className="overflow-hidden rounded-xl border border-border">
                    <table className="w-full text-sm">
                      <thead className="border-b border-border bg-muted/30">
                        <tr className="text-left text-xs text-muted-foreground">
                          <th className="px-4 py-2 font-medium">Matrícula</th>
                          <th className="px-4 py-2 font-medium">Nome</th>
                          <th className="px-4 py-2 font-medium">Email</th>
                          <th className="px-4 py-2 font-medium">Propina</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {classStudents.map((s) => (
                          <tr key={s.id} className="hover:bg-accent/40">
                            <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{s.id}</td>
                            <td className="px-4 py-2.5 font-medium">{s.name}</td>
                            <td className="px-4 py-2.5 text-muted-foreground">{s.email}</td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                s.feeStatus === "paid" ? "bg-success/15 text-success" :
                                s.feeStatus === "pending" ? "bg-warning/20 text-warning-foreground" :
                                "bg-destructive/15 text-destructive"
                              }`}>
                                {s.feeStatus === "paid" ? "Pago" : s.feeStatus === "pending" ? "Pendente" : "Atrasado"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
