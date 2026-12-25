// The icon for each kind of action: red for the mouse, grey for the rest.
import { ArrowDownUp, Circle, CircleDot, Keyboard, MousePointerClick, Move, Route, Timer } from "lucide-react";

const ICONS = {
  "Mouse move": Move, "Mouse path": Route, "Mouse click": MousePointerClick, "Button down": CircleDot,
  "Button up": Circle, Scroll: ArrowDownUp, Wait: Timer,
};

export const isMouse = (action: string) => !action.startsWith("Key") && action !== "Wait";

export function ActionIcon({ action }: { action: string }) {
  const Icon = ICONS[action as keyof typeof ICONS] ?? Keyboard;
  return <Icon size={15} className={isMouse(action) ? "text-app-red" : "text-app-text-muted"} />;
}
