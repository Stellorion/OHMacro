// Time ruler, one mark per action and grey bars for waits. Scrolls sideways.
import { useEffect, useRef, useState } from "react";
import { Waypoints } from "lucide-react";
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { isMouse } from "./ActionIcon";
import { Panel } from "./common/Panel";

const MIN_GAP = 14; // marks never sit closer than this, so each one is clickable
const TICK = 160; // a time label every this many pixels

type Props = { events: MacroEvent[]; rows: Row[]; selected: number; onSelect: (start: number) => void };

export function Timeline({ events, rows, selected, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(600);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  // running total: the moment (in ms) at which each event starts
  let clock = 0;
  const startTimes = events.map((event) => {
    const start = (clock += event.delayMs);
    if (event.kind.type === "Wait") clock += event.kind.ms;
    return start;
  });
  const scale = Math.max(0.2, (boxWidth - 16) / Math.max(clock, 1)); // pixels per ms

  // [time, x] pairs: by time, but crowded marks are pushed to the right
  const points: [number, number][] = [[0, 4]];
  const add = (time: number) => {
    const [lastTime, lastX] = points[points.length - 1];
    const x = Math.max(lastX + (time - lastTime) * scale, points.length > 1 ? lastX + MIN_GAP : 4);
    points.push([time, x]);
    return x;
  };
  const marks = rows.map((row) => ({ row, x: add(startTimes[row.start]) }));
  const [endTime, endX] = points[points.length - 1];
  const width = Math.max(endX + (clock - endTime) * scale + 12, boxWidth);

  // read the ruler and the wait bars from the same points, so they always agree
  const convert = (value: number, from: 0 | 1) => {
    const to = from === 0 ? 1 : 0;
    const next = points.findIndex((p, i) => i > 0 && p[from] >= value);
    if (next < 0) {
      const last = points[points.length - 1];
      return last[to] + (value - last[from]) * (from === 0 ? scale : 1 / scale);
    }
    const a = points[next - 1];
    const b = points[next];
    return a[to] + ((value - a[from]) / (b[from] - a[from] || 1)) * (b[to] - a[to]);
  };
  const ticks = Array.from({ length: Math.floor((width - 40) / TICK) + 1 }, (_, i) => i * TICK);

  // keep the selected mark visible without moving the page
  useEffect(() => {
    const mark = marks.find((m) => m.row.start === selected);
    const view = box.current!;
    if (mark && (mark.x < view.scrollLeft || mark.x > view.scrollLeft + view.clientWidth - 20))
      view.scrollLeft = mark.x - view.clientWidth / 2;
  }, [selected]);

  return (
    <Panel title="Timeline" subtitle="Event density over time" icon={<Waypoints />}
      action={<span className="font-mono text-xs text-app-text-muted">{events.length} events · {(clock / 1000).toFixed(2)} s</span>}>
      <div className="p-4">
        <div ref={box} className="overflow-x-auto pb-1">
          <div className="relative" style={{ width }}>
            <div className="relative h-5 font-mono text-[10px] text-app-text-muted">
              {ticks.map((x) => <span key={x} className="absolute" style={{ left: x }}>{(convert(x, 1) / 1000).toFixed(2)}s</span>)}
            </div>
            <div className="relative h-14 rounded-md border bg-app-bg">
              {ticks.slice(1).map((x) => <span key={x} className="absolute inset-y-0 w-px bg-app-border" style={{ left: x }} />)}
              {marks.map(({ row, x }) => (
                <div key={row.start}>
                  {events[row.start].kind.type === "Wait" ? (
                    <button aria-label="Select wait" title={`${row.details} at ${(startTimes[row.start] / 1000).toFixed(2)} s`}
                      onClick={() => onSelect(row.start)}
                      className={`absolute top-8 h-3 rounded-full bg-app-text-muted/30 ${selected === row.start ? "ring-2 ring-white" : ""}`}
                      style={{ left: x, width: Math.max(14, convert(startTimes[row.start] + (events[row.start].kind as { ms: number }).ms, 0) - x) }} />
                  ) : (
                  <button onClick={() => onSelect(row.start)} style={{ left: x }}
                    title={`${row.action} ${row.details} at ${(startTimes[row.start] / 1000).toFixed(2)} s`}
                    className={`absolute h-7 w-1.5 -translate-x-1/2 rounded-full ${isMouse(row.action) ? "top-2 bg-app-red" : "top-4 bg-app-text-secondary"} ${selected === row.start ? "ring-2 ring-white" : ""}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-2 flex gap-4 text-xs text-app-text-muted">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-md bg-app-red" />
            Mouse
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-md bg-app-text-muted" /> 
            Keyboard
          </span>
          <span className="flex items-center gap-2">
            <span className="w-4 h-1.5 rounded-md bg-app-text-muted/50" />
            Wait
          </span>
        </div>
      </div>
    </Panel>
  );
}
