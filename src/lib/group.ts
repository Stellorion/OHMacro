// Merges raw down/up events into the rows you see.
import { MacroEvent } from "../types/macro-events";
import { keyName } from "./keys";

// `indices` are the raw events in this row. They may not be next to each other.
export interface Row { start: number; indices: number[]; action: string; details: string; heldMs?: number }

function single({ kind: k }: MacroEvent): [string, string] {
  switch (k.type) {
    case "MouseMove": return ["Mouse move", `to ${k.x}, ${k.y}`];
    case "KeyDown": return ["Key down", keyName(k.key)];
    case "KeyUp": return ["Key up", keyName(k.key)];
    case "Scroll": return ["Scroll", `${k.delta < 0 ? "Down" : "Up"} × ${Math.abs(k.delta)}`];
    case "Wait": return ["Wait", `${k.ms} ms pause`];
    default: return [k.type.replace(/([a-z])([A-Z])/, (_, a, b) => `${a} ${b.toLowerCase()}`), `${k.button} at ${k.x}, ${k.y}`];
  }
}

const isModifier = (key: string) => /^(Control|Shift|Alt|Meta)/.test(key);

/** A shortcut such as Ctrl+C: modifiers around at most one other key, with nothing in between. */
function combo(events: MacroEvent[], start: number) {
  const held = new Set<string>();
  const names: string[] = [];
  for (let i = start; i < events.length; i++) {
    const k = events[i].kind;
    if (k.type === "KeyDown") { if (!held.has(k.key)) names.push(k.key); held.add(k.key); } // skip repeats
    else if (k.type !== "KeyUp" || !held.delete(k.key)) return null;
    if (!held.size) {
      const isShortcut = names.length > 1 && isModifier(names[0]) && names.filter((n) => !isModifier(n)).length <= 1;
      return isShortcut ? { indices: Array.from({ length: i - start + 1 }, (_, n) => start + n), details: names.map(keyName).join("+") } : null;
    }
  }
  return null;
}

export function groupEvents(events: MacroEvent[]): Row[] {
  const rows: Row[] = [];
  const used = new Set<number>(); // events that already belong to a row
  events.forEach((event, i) => {
    if (used.has(i)) return;
    const a = event.kind;
    const b = events[i + 1]?.kind;
    const [action, details] = single(event);
    let row: Row = { start: i, indices: [i], action, details };
    if (a.type === "MouseMove") {
      // neighbouring moves become one "Mouse path" row
      let end = i;
      while (events[end + 1]?.kind.type === "MouseMove") end++;
      const last = events[end].kind;
      if (end > i && last.type === "MouseMove") {
        const indices = Array.from({ length: end - i + 1 }, (_, n) => i + n);
        row = { start: i, indices, action: "Mouse path", details: `${indices.length} points: ${a.x}, ${a.y} to ${last.x}, ${last.y}` };
      }
    } else if (a.type === "KeyDown") {
      const shortcut = combo(events, i);
      // find this key's own release, even if other keys were typed in between
      const up = events.findIndex((e, j) => j > i && !used.has(j) && e.kind.type === "KeyUp" && e.kind.key === a.key);
      if (shortcut) row = { start: i, action: "Key press", ...shortcut };
      else if (up > i) {
        // the press, its auto-repeats and the release form one row
        const between = events.slice(i + 1, up + 1);
        const repeats = between.flatMap((e, n) => (e.kind.type === "KeyDown" && e.kind.key === a.key ? [i + 1 + n] : []));
        const heldMs = between.reduce((total, e) => total + e.delayMs, 0);
        row = { start: i, indices: [i, ...repeats, up], action: "Key press", details: keyName(a.key), heldMs };
      }
    } else if (a.type === "ButtonDown" && b?.type === "ButtonUp" && a.button === b.button && a.x === b.x && a.y === b.y) {
      row = { start: i, indices: [i, i + 1], action: "Mouse click", details: `${a.button} at ${a.x}, ${a.y}` };
    }
    row.indices.forEach((n) => used.add(n));
    rows.push(row);
  });
  return rows;
}