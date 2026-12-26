// The one card layout every section uses (built on the shadcn Card).
import { ReactNode } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "./Card";

export const lineStyle = "flex min-h-12 items-center gap-3 border-b px-4 py-2 text-sm font-semibold last:border-b-0";

export function Panel({ icon, title, subtitle, action, children }: { icon?: ReactNode; title: ReactNode; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex items-center gap-3 border-b px-4 pt-3 last:border-b-0">
        {icon && <span className="text-app-text-muted [&>svg]:size-4">{icon}</span>}
        <div className="flex-1">
          <CardTitle className="text-sm">{title}</CardTitle>
          {subtitle && <CardDescription className="text-xs">{subtitle}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      {children}
    </Card>
  );
}
