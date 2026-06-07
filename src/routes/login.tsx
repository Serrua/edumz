import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { GraduationCap, Mail, Lock, ArrowRight, BookOpenCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { login, dashboardPath, type UserRole } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — EduMZ" },
      { name: "description", content: "Acesse a plataforma escolar EduMZ — gestão moderna para escolas em Moçambique." },
    ],
  }),
  component: LoginPage,
});

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: "estudante", label: "Estudante", desc: "Frequência, notas e propinas" },
  { value: "professor", label: "Professor", desc: "Turmas, frequência e avaliações" },
  { value: "diretor", label: "Diretor", desc: "Gestão e relatórios da escola" },
];

function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<UserRole>("estudante");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const user = login(role);
      navigate({ to: dashboardPath(user.role) });
    }, 500);
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      {/* Left visual panel */}
      <div className="relative hidden overflow-hidden bg-[image:var(--gradient-hero)] lg:block">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px, 60px 60px" }} />
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-bold">EduMZ</p>
              <p className="text-xs opacity-80">Plataforma escolar de Moçambique</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Gestão escolar moderna
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Tudo o que a sua escola precisa, num só lugar.
            </h1>
            <p className="max-w-md text-base opacity-90">
              Frequência, avaliações, propinas com M-Pesa e relatórios em tempo real — concebido para escolas moçambicanas.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { v: "12k+", l: "Estudantes" },
                { v: "98%", l: "Frequência" },
                { v: "24/7", l: "Acesso" },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-2xl font-bold">{s.v}</p>
                  <p className="text-xs opacity-80">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs opacity-70">© {new Date().getFullYear()} EduMZ — Maputo, Moçambique</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center bg-background px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">EduMZ</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Bem-vindo de volta</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Selecione o seu perfil e entre na sua conta.
          </p>

          {/* Role selector */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  role === r.value
                    ? "border-primary bg-accent shadow-[var(--shadow-md)]"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <p className={cn("text-sm font-semibold", role === r.value && "text-primary")}>
                  {r.label}
                </p>
                <p className="mt-0.5 hidden text-[11px] text-muted-foreground sm:block">{r.desc}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Email ou número de matrícula</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu.email@escola.mz"
                  className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-3 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium">Palavra-passe</label>
                <button type="button" className="text-xs font-medium text-primary hover:underline">
                  Esqueceu?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-3 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              Manter-me ligado
            </label>

            <Button
              type="submit"
              disabled={loading}
              className="group h-11 w-full rounded-xl bg-[image:var(--gradient-primary)] text-base font-semibold shadow-[var(--shadow-glow)] hover:opacity-95"
            >
              {loading ? "A entrar..." : (
                <>
                  Entrar
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>

            <p className="rounded-xl bg-accent/60 p-3 text-xs text-muted-foreground">
              <BookOpenCheck className="mr-1 inline h-3.5 w-3.5 text-primary" />
              <span className="font-medium text-foreground">Demo:</span> use qualquer email e palavra-passe — escolha o perfil acima.
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Precisa de ajuda? <Link to="/" className="font-medium text-primary hover:underline">Contacte a secretaria</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
