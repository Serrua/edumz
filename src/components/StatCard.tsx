import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  variant?: "primary" | "success" | "warning" | "muted";
}

const variants = {
  primary: "bg-[image:var(--gradient-primary)] text-primary-foreground",
  success: "bg-[image:var(--gradient-success)] text-success-foreground",
  warning: "bg-[image:var(--gradient-warning)] text-warning-foreground",
  muted: "bg-card text-card-foreground border border-border",
};

export function StatCard({ label, value, hint, icon: Icon, variant = "muted" }: StatCardProps) {
  const isMuted = variant === "muted";
  return (
    <div
      className={cn(
        "rounded-2xl p-5 shadow-[var(--shadow-md)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]",
        variants[variant],
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={cn("text-xs font-medium uppercase tracking-wide", isMuted ? "text-muted-foreground" : "opacity-90")}>
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          {hint && (
            <p className={cn("mt-1 text-xs", isMuted ? "text-muted-foreground" : "opacity-80")}>{hint}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            isMuted ? "bg-accent text-accent-foreground" : "bg-white/20 backdrop-blur-sm",
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
