// Text box for typing a key ("g") or a shortcut ("ctrl+c").
import { useEffect, useState } from "react";
import { Input } from "./common/Input";
import { toKey } from "../lib/keys";

type Props = { value: string; disabled: boolean; onCommit: (keys: string[]) => void };

export function KeyInput({ value, disabled, onCommit }: Props) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const keys = text.split("+").map(toKey);
  const isValid = keys.every(Boolean);

  // only save complete, known keys; otherwise restore the old text
  const commit = () => {
    if (text === value) return;
    if (isValid) onCommit(keys as string[]);
    else setText(value);
  };

  return (
    <Input className="w-32" aria-label="Key" aria-invalid={!isValid} disabled={disabled} value={text}
      onChange={(e) => setText(e.target.value)} onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()} />
  );
}
