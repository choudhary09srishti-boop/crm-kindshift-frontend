import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Section({
  title,
  description,
  children,
  className,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn("glass rounded-2xl p-5 animate-fade-up", className)}>
      <div className="flex items-start justify-between mb-4 gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
