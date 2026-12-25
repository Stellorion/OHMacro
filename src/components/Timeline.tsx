// A sideways-scrolling strip of the actions, in order. Click a mark to select it.
import { useEffect, useRef } from "react";
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { Panel } from "./common/Panel";

const PX_PER_MS = 0.2; // one second is 200 pixels wide
const MIN_GAP = 28; // marks never sit closer than this, so each one is clickable

type Props = { events: MacroEvent[]; rows: Row[]; selected: number; onSelect: (start: number) => void };

export function Timeline({ events, rows, selected, onSelect }: Props) {
  // running total: the moment (in ms) at which each event starts
  let clock = 0;
  const startTimes = events.map((event) => {
    const start = (clock += event.delayMs);
    if (event.kind.type === "Wait") clock += event.kind.ms;
    return start;
  });

  // place by time, pushing crowded marks to the right
  let previous = 8 - MIN_GAP;
  const marks = rows.map((row, index) => {
    previous = Math.max(8 + startTimes[row.start] * PX_PER_MS, previous + MIN_GAP);
    return { row, number: index + 1, x: previous, time: (startTimes[row.start] / 1000).toFixed(2) };
  });

  // bring the selected mark into view
  const selectedMark = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    selectedMark.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selected]);

  return (
    <Panel title="Timeline" action={<span className="text-sm">{events.length} events · {(clock / 1000).toFixed(2)} s</span>}>
      <div className="overflow-x-auto border-t border-app-border p-4">
        <div className="relative h-16 min-w-full rounded-lg bg-app-bg" style={{ width: previous + MIN_GAP }}>
          {marks.map(({ row, number, x, time }) => (
            <button key={row.start} ref={selected === row.start ? selectedMark : undefined}
              title={`${number}. ${row.action} ${row.details} at ${time} s`}
              onClick={() => onSelect(row.start)} style={{ left: x }}
              className="absolute top-1 flex w-6 -translate-x-1/2 flex-col items-center gap-1 text-xs text-app-text-muted">
              <span className={`h-9 w-1.5 rounded ${row.action.startsWith("Key") ? "bg-app-text-muted" : "bg-app-red"} ${selected === row.start ? "ring-2 ring-white" : ""}`} />
              {number}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
