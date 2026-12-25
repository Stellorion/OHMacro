// The starting values for each "Insert" button.
import { EventKind, MacroEvent } from "../types/macro-events";

const make = (...kinds: EventKind[]): MacroEvent[] => kinds.map((kind) => ({ enabled: true, delayMs: 80, kind }));
const at = { button: "Left" as const, x: 0, y: 0 };

export const newActions: Record<string, () => MacroEvent[]> = {
  "Mouse click": () => make({ type: "MouseClick", ...at }),
  "Mouse move": () => make({ type: "MouseMove", x: 0, y: 0 }),
  "Button down": () => make({ type: "ButtonDown", ...at }),
  "Button up": () => make({ type: "ButtonUp", ...at }),
  Scroll: () => make({ type: "Scroll", delta: -1 }),
  "Key press": () => make({ type: "KeyDown", key: "Return" }, { type: "KeyUp", key: "Return" }),
  Wait: () => make({ type: "Wait", ms: 1000 }),
};
