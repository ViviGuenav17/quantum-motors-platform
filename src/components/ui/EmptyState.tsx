import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  message: string;
  action?: ReactNode;
};

export function EmptyState({ icon: Icon, title, subtitle, message, action }: EmptyStateProps) {
  return (
    <div className="w-full">
      <div className="mb-5 flex w-full items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="mb-1 text-base font-medium text-brand-dark">{title}</h1>
          <p className="text-xs text-brand-muted">{subtitle}</p>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-brand-border bg-brand-panel px-10 py-10">
        <Icon size={22} className="text-brand-muted" />
        <span className="text-xs text-brand-muted">{message}</span>
      </div>
    </div>
  );
}