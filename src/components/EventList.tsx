// The list of actions, with buttons to insert new ones.
import { Button } from "./common/Button";
import { ListVideo, Plus, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { groupEvents, Row } from "../lib/group";
import { newActions } from "../lib/newActions";
import { MacroEvent } from "../types/macro-events";
import { ActionIcon } from "./ActionIcon";
import { useRowDrag } from "../hooks/useRowDrag";
import { EventRow } from "./EventRow";
import { Panel, lineStyle } from "./common/Panel";

export type Selection = { start: number; raw: boolean }; // raw: a sub event

type Props = {
  events: MacroEvent[]; rows: Row[]; selected: Selection; disabled: boolean;
  jump: { start: number } | null; // set when a timeline mark is clicked
  onSelect: (selection: Selection) => void; onSave: (events: MacroEvent[]) => void; onUndo: () => void; canUndo: boolean;
};

export function EventList({ events, rows, selected, jump, disabled, onSelect, onSave, onUndo, canUndo }: Props) {
  const [openRows, setOpenRows] = useState<number[]>([]);

  // scroll only the list (never the page) to the event picked on the timeline
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector(`[data-row="${jump?.start}"]`);
    if (!box || !row) return;
    box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
  }, [jump]);

  // change `length` events starting at `start`
  const change = (indices: number[], changes: Partial<MacroEvent>) =>
    onSave(events.map((e, i) => (indices.includes(i) ? { ...e, ...changes } : e)));

  // new actions go after the selected row, or at the end
  const insert = (added: MacroEvent[]) => {
    const row = rows.find((r) => r.start === selected.start);
    const at = selected.raw ? selected.start + 1 : row ? row.indices[row.indices.length - 1] + 1 : events.length;
    onSave([...events.slice(0, at), ...added, ...events.slice(at)]);
  };

  // put the dragged row before (moving up) or after (moving down) the target row
  const moveRow = (from: number, to: number) => {
    const source = rows.find((r) => r.start === from);
    const target = rows.find((r) => r.start === to);
    if (!source || !target) return;
    const rest = events.filter((_, i) => !source.indices.includes(i));
    const edge = to > from ? target.indices[target.indices.length - 1] + 1 : target.indices[0];
    const at = edge - source.indices.filter((i) => i < edge).length;
    onSave([...rest.slice(0, at), ...source.indices.map((i) => events[i]), ...rest.slice(at)]);
    onSelect({ start: at, raw: false });
    setOpenRows([]);
  };
  const drag = useRowDrag(list, moveRow);

  const renderRow = (row: Row, isChild = false) => (
    <EventRow key={`${isChild}-${row.start}`} row={row}
      number={isChild ? undefined : rows.indexOf(row) + 1} disabled={disabled}
      events={row.indices.map((i) => events[i])}
      isSelected={selected.start === row.start && selected.raw === isChild} isOpen={openRows.includes(row.start)}
      onSelect={() => onSelect({ start: row.start, raw: isChild })}
      onDragStart={isChild ? undefined : () => drag.start(row.start)}
      dropStyle={isChild ? "" : drag.dropStyle(row.start)}
      onToggleOpen={() => setOpenRows(openRows.includes(row.start) ? openRows.filter((s) => s !== row.start) : [...openRows, row.start])}
      onEnable={(enabled) => change(row.indices, { enabled })}
      onDelay={(value) => change([row.start], events[row.start].kind.type === "Wait"
        ? { delayMs: 0, kind: { type: "Wait", ms: value } }
        : { delayMs: value })} />
  );

  return (
    <Panel title="Events" subtitle="Select a row to inspect it" icon={<ListVideo />}
      action={<div className="flex gap-2">
        <Button variant="ghost" className="py-4 border border-app-border" size="sm" disabled={disabled || !canUndo} onClick={onUndo} title="Ctrl+Z"><Undo2 /> Undo</Button>
        <Button variant="ghost" className="py-4 border border-app-border" size="sm" disabled={disabled || !events.length} onClick={() => onSave([])}><Trash2 /> Clear all</Button>
      </div>}>
      <div className={`${lineStyle} flex-wrap`}>
        <span className="flex items-center gap-1 text-app-text-muted"><Plus size={14} /> Insert</span>
        {Object.entries(newActions).map(([label, make]) => (
          <Button key={label} variant="outline" size="sm" disabled={disabled} onClick={() => insert(make())}>
            <ActionIcon action={label} /> {label}
          </Button>
        ))}
      </div>
      {/* column titles: widths match EventRow */}
      <div className={`${lineStyle} border-l-2 border-l-transparent text-xs text-app-text-muted`}>
        <span className="w-4" />
        <span className="w-8 text-right">#</span>
        <span className="w-10">On</span>
        <span className="w-36">Action</span>
        <span className="flex-1">Details</span>
        <span className="w-28">Delay</span>
      </div>
      <div ref={list} className="max-h-112 overflow-y-auto">
        {!events.length && <p className={lineStyle}>Press Record to capture your first macro.</p>}
        {rows.map((row) => (
          <div key={row.start}>
            {renderRow(row)}
            {openRows.includes(row.start) &&
              row.indices.slice(0, 100).map((i) => // long paths: show the first 100
                renderRow({ ...groupEvents([events[i]])[0], start: i, indices: [i] }, true))}
          </div>
        ))}
      </div>
    </Panel>
  );
}
