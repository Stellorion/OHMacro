// Translates between what you type ("a", "enter") and the backend's key names ("KeyA", "Return").

const ALIASES: Record<string, string> = {
  ctrl: "ControlLeft", shift: "ShiftLeft", alt: "Alt", win: "MetaLeft", enter: "Return", esc: "Escape",
  up: "UpArrow", down: "DownArrow", left: "LeftArrow", right: "RightArrow",
  "-": "Minus", "=": "Equal", "[": "LeftBracket", "]": "RightBracket", ";": "SemiColon",
  "'": "Quote", "\\": "BackSlash", ",": "Comma", ".": "Dot", "/": "Slash", "`": "BackQuote",
};

const NAMED = ["Tab", "Space", "Return", "Escape", "Backspace", "Delete", "Insert", "Home", "End", "PageUp", "PageDown", "CapsLock",
  ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`)];

/** Returns the backend name, or null if the text is not a key we know. */
export function toKey(text: string): string | null {
  const t = text.trim().toLowerCase();
  if (/^[a-z]$/.test(t)) return `Key${t.toUpperCase()}`;
  if (/^[0-9]$/.test(t)) return `Num${t}`;
  return ALIASES[t] ?? NAMED.find((n) => n.toLowerCase() === t) ?? null;
}

/** Short label for a backend key name. */
export function keyName(key: string): string {
  const alias = Object.keys(ALIASES).find((a) => ALIASES[a] === key);
  if (alias) return alias;
  return key.replace(/^Key|^Num(?=\d)/, "").replace(/^(Control|Shift|Meta)Right$/, "$1");
}

/** "ctrl+KeyR" is shown as "Ctrl + R". */
export const prettyHotkey = (hotkey = "") =>
  hotkey.split("+").map((part) => part.replace(/^(Key|Digit)/, "").replace(/^./, (c) => c.toUpperCase())).join(" + ");
