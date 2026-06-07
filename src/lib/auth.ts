export type UserRole = "estudante" | "professor" | "diretor";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

const KEY = "edu_mz_user";

const DEMO_USERS: Record<UserRole, AuthUser> = {
  estudante: {
    id: "EST-2025-0142",
    name: "Aurélio Macamo",
    email: "aurelio.macamo@escola.mz",
    role: "estudante",
  },
  professor: {
    id: "PROF-118",
    name: "Prof. Helena Sitoe",
    email: "helena.sitoe@escola.mz",
    role: "professor",
  },
  diretor: {
    id: "DIR-001",
    name: "Dr. Manuel Chissano",
    email: "diretor@escola.mz",
    role: "diretor",
  },
};

export function login(role: UserRole): AuthUser {
  const user = DEMO_USERS[role];
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(user));
  }
  return user;
}

export function getUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function logout() {
  if (typeof window !== "undefined") localStorage.removeItem(KEY);
}

export function dashboardPath(role: UserRole): string {
  if (role === "estudante") return "/estudante/";
  if (role === "professor") return "/professor/";
  return "/admin/";
}
