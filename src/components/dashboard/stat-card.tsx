import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  delta?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "flat";
  className?: string;
}

export function StatCard({ label, value, delta, icon: Icon, trend = "up", className }: Props) {
  const trendColor =
    trend === "up" ? "text-success" : trend === "down" ? "text-destructive" : "text-muted-foreground";
  return (
    <div className={cn("glass rounded-2xl p-5 animate-fade-up", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          {delta && <p className={cn("mt-1 text-xs font-medium", trendColor)}>{delta}</p>}
        </div>
        <div
          className="rounded-xl p-2.5"
          style={{
            background: "linear-gradient(135deg, #7c3aed, #2563eb)",
            boxShadow: "0 0 12px rgba(124,58,237,0.4)",
          }}
        >
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}