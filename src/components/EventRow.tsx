// One line of the event list. Double-click a group to open or close it.
import { ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { ActionIcon } from "./ActionIcon";
import { UnitInput } from "./UnitInput";
import { Switch } from "./common/Switch";
import { lineStyle } from "./common/Panel";

type Props = {
  row: Row;
  number?: number; // position in the list (not shown on raw events)
  events: MacroEvent[]; // the raw events inside this row
  isOpen?: boolean;
  isSelected: boolean;
  disabled: boolean;
  onSelect: () => void;
  onToggleOpen?: () => void;
  onDragStart?: () => void; // only whole rows can be dragged
  dropStyle?: string; // red line showing where the dragged row lands
  onEnable: (enabled: boolean) => void;
  onDelay: (delayMs: number) => void;
};

export function EventRow(p: Props) {
  const isGroup = p.number !== undefined && p.row.indices.length > 1;
  return (
    <div data-row={p.number === undefined ? undefined : p.row.start} onClick={p.onSelect}
      onDoubleClick={(e) => {
        const onControl = (e.target as Element).closest("input, [role=switch]");
        if (isGroup && !onControl) p.onToggleOpen?.();
      }}
      className={`${lineStyle} cursor-pointer select-none font-normal ${p.dropStyle ?? ""} border-l-2 ${p.isSelected ? "border-l-app-red bg-app-surface-hover" : "border-l-transparent"}`}>
      <span className="w-4 touch-none cursor-grab text-app-text-muted"
        onPointerDown={(e) => { if (p.onDragStart && !p.disabled) { e.preventDefault(); p.onDragStart(); } }}>
        {p.onDragStart && <GripVertical size={14} />}
      </span>
      <span className="w-8 text-right tabular-nums text-app-text-muted">{p.number}</span>
      <span className="w-10">
        <Switch aria-label="Enabled" disabled={p.disabled}
          checked={p.events.every((e) => e.enabled)} onCheckedChange={(on) => p.onEnable(on === true)} />
      </span>
      <button className={`flex w-36 items-center gap-2 text-left ${p.number === undefined ? "pl-4" : ""}`}>
        <ActionIcon action={p.row.action} />
        {p.row.action}
        {isGroup && (p.isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
      </button>
      <span className="flex-1 truncate font-mono text-xs text-app-text-muted">{p.row.details}{(p.row.heldMs ?? 0) >= 300 && `, held ${(p.row.heldMs! / 1000).toFixed(2)} s`}
      </span>
      <UnitInput label="Delay" suffix="ms" min={0} disabled={p.disabled} value={p.events[0].kind.type === "Wait" ? p.events[0].kind.ms : p.events[0].delayMs} onChange={p.onDelay} />
    </div>
  );
}