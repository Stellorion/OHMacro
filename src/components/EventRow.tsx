// One line of the event list.
import { ChevronDown, ChevronRight } from "lucide-react";
import { Switch } from "./common/Switch";
import { Input } from "./common/Input";
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { lineStyle } from "./common/Panel";

type Props = {
  row: Row;
  number?: number; // position in the list (not shown on raw events)
  events: MacroEvent[]; // the raw events inside this row
  isChild?: boolean; // true for an expanded raw event
  isOpen?: boolean;
  isSelected: boolean;
  disabled: boolean;
  onSelect: () => void;
  onToggleOpen?: () => void;
  onEnable: (enabled: boolean) => void;
  onDelay: (delayMs: number) => void;
};

export function EventRow(p: Props) {
  return (
    <div onClick={p.onSelect}
      className={`${lineStyle} cursor-pointer ${p.isChild ? "pl-14" : ""} ${p.isSelected ? "bg-app-surface-hover" : ""}`}>
      {!p.isChild && (
        <button className="w-4" disabled={p.row.indices.length === 1} aria-label="Show raw events" onClick={p.onToggleOpen}>
          {p.row.indices.length > 1 && (p.isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
        </button>
      )}
      <span className="w-8 text-right text-app-text-muted tabular-nums">{p.number}</span>
      <Switch aria-label="Enabled" disabled={p.disabled}
        checked={p.events.every((e) => e.enabled)} onCheckedChange={(checked) => p.onEnable(checked === true)} />
      <button className="w-28 text-left">{p.row.action}</button>
      <span className="flex-1 truncate text-app-text-muted">{p.row.details}</span>
      <Input type="number" min={0} className="w-24 text-right" aria-label="Delay in ms" disabled={p.disabled}
        value={p.events[0].delayMs} onChange={(e) => p.onDelay(Math.max(0, Math.round(+e.target.value)))} />
      <span className="text-app-text-muted">ms</span>
    </div>
  );
}
