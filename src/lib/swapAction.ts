// Replaces a row's action with another one, keeping position, button and timing.
import { MacroEvent } from "../types/macro-events";
import { Row } from "./group";
import { newActions } from "./newActions";

export function swapAction(events: MacroEvent[], row: Row, label: string): MacroEvent[] {
  const first = events[row.start];
  const old: any = first.kind;

  const added = newActions[label]().map((event) => {
    const next: any = { ...event.kind };
    for (const key of ["x", "y", "button"]) {
      if (key in next && old[key] !== undefined) next[key] = old[key];
    }
    // a Wait's duration is its whole timing, so it has no extra delay
    return { ...first, ...(next.type === "Wait" && { delayMs: 0 }), kind: next };
  });

  const rest = events.slice(row.start).filter((_, i) => !row.indices.includes(i + row.start));
  return [...events.slice(0, row.start), ...added, ...rest];
}
