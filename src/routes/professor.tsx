import { createFileRoute, Outlet } from "@tanstack/react-router";
import { BarChart3, School, CalendarCheck, ClipboardList } from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/DashboardLayout";

export const Route = createFileRoute("/professor")({
  component: ProfessorLayout,
});

const NAV: NavItem[] = [
  { to: "/professor/", label: "Painel", icon: BarChart3 },
  { to: "/professor/classes", label: "Minhas Turmas", icon: School },
  { to: "/professor/attendance", label: "Frequência", icon: CalendarCheck },
  { to: "/professor/grades", label: "Avaliações", icon: ClipboardList },
];

function ProfessorLayout() {
  return (
    <DashboardLayout role="professor" roleLabel="Professor" navItems={NAV}>
      <Outlet />
    </DashboardLayout>
  );
}
