// The list of actions, with buttons to insert new ones.
import { Button } from "./common/Button";
import { useState } from "react";
import { groupEvents, Row } from "../lib/group";
import { newActions } from "../lib/newActions";
import { MacroEvent } from "../types/macro-events";
import { EventRow } from "./EventRow";
import { Panel, lineStyle } from "./common/Panel";

type Props = {
  events: MacroEvent[]; rows: Row[]; selected: number; disabled: boolean;
  onSelect: (start: number) => void; onSave: (events: MacroEvent[]) => void;
};

export function EventList({ events, rows, selected, disabled, onSelect, onSave }: Props) {
  const [openRows, setOpenRows] = useState<number[]>([]);

  // change `length` events starting at `start`
  const change = (indices: number[], changes: Partial<MacroEvent>) =>
    onSave(events.map((e, i) => (indices.includes(i) ? { ...e, ...changes } : e)));

  // new actions go after the selected row, or at the end
  const insert = (added: MacroEvent[]) => {
    const row = rows.find((r) => r.start === selected);
    const at = row ? row.indices[row.indices.length - 1] + 1 : events.length;
    onSave([...events.slice(0, at), ...added, ...events.slice(at)]);
  };

  // how many rows of each action there are, e.g. { "Key press": 5 }
  const counts: Record<string, number> = {};
  rows.forEach((r) => { counts[r.action] = (counts[r.action] ?? 0) + 1; });

  const renderRow = (row: Row, isChild = false) => (
    <EventRow key={`${isChild}-${row.start}`} row={row}
      number={isChild ? undefined : rows.indexOf(row) + 1} isChild={isChild} disabled={disabled}
      events={row.indices.map((i) => events[i])}
      isSelected={selected === row.start} isOpen={openRows.includes(row.start)}
      onSelect={() => onSelect(row.start)}
      onToggleOpen={() => setOpenRows(openRows.includes(row.start) ? openRows.filter((s) => s !== row.start) : [...openRows, row.start])}
      onEnable={(enabled) => change(row.indices, { enabled })}
      onDelay={(delayMs) => change([row.start], { delayMs })} />
  );

  return (
    <Panel title="Events" action={<Button variant="outline" size="sm" disabled={disabled || !events.length} onClick={() => onSave([])}>Clear all</Button>}>
      <div className={`${lineStyle} flex-wrap`}>
        Insert
        {Object.entries(newActions).map(([label, make]) => (
          <Button key={label} variant="outline" size="sm" disabled={disabled} onClick={() => insert(make())}>{label}</Button>
        ))}
      </div>
      <div className={`${lineStyle} flex-wrap text-app-text-muted`}>
        <span>{rows.length} actions ({events.length} raw events)</span>
        {Object.entries(counts).map(([action, count]) => <span key={action}>{action}: {count}</span>)}
      </div>
      {!events.length && <p className={lineStyle}>Press Record to capture your first macro.</p>}
      {rows.map((row) => (
        <div key={row.start}>
          {renderRow(row)}
          {openRows.includes(row.start) &&
            row.indices.slice(0, 100).map((i) => // long paths: show the first 100
              renderRow({ ...groupEvents([events[i]])[0], start: i, indices: [i] }, true))}
        </div>
      ))}
    </Panel>
  );
}
