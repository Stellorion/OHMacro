// A strip showing when each action happens. Click a mark to select it.
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { Panel } from "./common/Panel";

type Props = { events: MacroEvent[]; rows: Row[]; selected: number; onSelect: (start: number) => void };

export function Timeline({ events, rows, selected, onSelect }: Props) {
  // running total: the moment (in ms) at which each event starts
  let clock = 0;
  const startTimes = events.map((event) => {
    const start = (clock += event.delayMs);
    if (event.kind.type === "Wait") clock += event.kind.ms;
    return start;
  });
  const total = Math.max(clock, 1);

  return (
    <Panel title="Timeline" action={<span className="text-sm">{(clock / 1000).toFixed(2)} s</span>}>
      <div className="border-t border-app-border p-4">
        <div className="relative mr-1 h-12 rounded-lg bg-app-bg">
          {rows.map((row) => (
            <button key={row.start} aria-label={`${row.action} ${row.details}`} title={row.action}
              onClick={() => onSelect(row.start)}
              className={`absolute top-2 h-8 w-1 rounded ${row.action.startsWith("Key") ? "bg-app-text-muted" : "bg-app-red"} ${selected === row.start ? "ring-2 ring-white" : ""}`}
              style={{ left: `${(startTimes[row.start] / total) * 100}%` }} />
          ))}
        </div>
      </div>
    </Panel>
  );
}
