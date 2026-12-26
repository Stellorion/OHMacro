import { Keyboard } from "lucide-react";
// Click a hotkey, then press the keys you want. Esc cancels.
import { KeyboardEvent, useState } from "react";
import { MacroService } from "../services/MacroService";
import { prettyHotkey } from "../lib/keys";
import { Button } from "./common/Button";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

type Name = "record_hotkey" | "play_hotkey";

// these may be used alone; typing keys need Ctrl, Alt or Shift
const ALONE = /^(F([1-9]|1[0-2])|Insert|Home|End|PageUp|PageDown|Pause)$/;
const WITH_MODIFIER = /^(Key[A-Z]|Digit\d|Space)$/;

export function HotkeyPanel({ settings, update, disabled }: PanelProps) {
  const [editing, setEditing] = useState<Name | null>(null);

  const start = (name: Name) => {
    setEditing(name);
    MacroService.pauseHotkeys(true); // so the current hotkeys can be pressed too
  };
  const stop = async () => {
    setEditing(null);
    await MacroService.pauseHotkeys(false);
  };

  const capture = async (e: KeyboardEvent) => {
    if (!editing || e.key === "Tab") return;
    e.preventDefault();
    if (e.code === "Escape") return stop();
    const hasModifier = e.ctrlKey || e.altKey || e.shiftKey;
    if (!ALONE.test(e.code) && !(hasModifier && WITH_MODIFIER.test(e.code))) return;
    const parts = [e.ctrlKey && "ctrl", e.altKey && "alt", e.shiftKey && "shift", e.code];
    await stop();
    update({ [editing]: parts.filter(Boolean).join("+") });
  };

  return (
    <Panel icon={<Keyboard />} title="Hotkeys">
      {([["record_hotkey", "Record"], ["play_hotkey", "Play"]] as const).map(([name, label]) => (
        <div key={name} className={`${lineStyle} justify-between`}>{label}
          <Button className="bg-app-bg hover:bg-app-bg border border-app-text-muted/25 hover:border-app-text-muted border-b-3" disabled={disabled} onClick={() => start(name)}
            onKeyDown={capture} onKeyUp={(e) => editing && e.preventDefault()}
            onBlur={() => editing === name && stop()}>
            {editing === name ? "Press keys…" : prettyHotkey(settings[name])}
          </Button>
        </div>
      ))}
    </Panel>
  );
}
