// The one card layout every section uses (built on the shadcn Card).
import { ReactNode } from "react";
import { Card, CardAction, CardHeader, CardTitle } from "./Card";

export const lineStyle = "flex items-center gap-3 border-t px-4 py-2.5 text-sm";

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="items-center py-3">
        <CardTitle>{title}</CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      {children}
    </Card>
  );
}
