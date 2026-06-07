import { createFileRoute, Outlet } from "@tanstack/react-router";
import { BarChart3, CalendarCheck, TrendingUp, Wallet } from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/DashboardLayout";

export const Route = createFileRoute("/estudante")({
  component: EstudanteLayout,
});

const NAV: NavItem[] = [
  { to: "/estudante/", label: "Painel", icon: BarChart3 },
  { to: "/estudante/grades", label: "Resultados", icon: TrendingUp },
  { to: "/estudante/attendance", label: "Frequência", icon: CalendarCheck },
  { to: "/estudante/fees", label: "Propinas", icon: Wallet },
];

function EstudanteLayout() {
  return (
    <DashboardLayout role="estudante" roleLabel="Estudante" navItems={NAV}>
      <Outlet />
    </DashboardLayout>
  );
}
