import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  BarChart3,
  GraduationCap,
  Users,
  School,
  Wallet,
  FileText,
  Settings,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/DashboardLayout";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const NAV: NavItem[] = [
  { to: "/admin/", label: "Painel", icon: BarChart3 },
  { to: "/admin/students", label: "Estudantes", icon: GraduationCap },
  { to: "/admin/teachers", label: "Professores", icon: Users },
  { to: "/admin/classes", label: "Turmas", icon: School },
  { to: "/admin/financial", label: "Financeiro", icon: Wallet },
  { to: "/admin/reports", label: "Relatórios", icon: FileText },
  { to: "/admin/settings", label: "Definições", icon: Settings },
];

function AdminLayout() {
  return (
    <DashboardLayout role="diretor" roleLabel="Diretor" navItems={NAV}>
      <Outlet />
    </DashboardLayout>
  );
}
