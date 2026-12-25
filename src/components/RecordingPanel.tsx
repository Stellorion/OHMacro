import { Circle } from "lucide-react";
// What gets captured while recording.
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
import { Switch } from "./common/Switch";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

const TOGGLES = [
  ["capture_clicks", "Mouse clicks and scroll"],
  ["capture_moves", "Mouse movement"],
  ["capture_keys", "Keyboard input"],
  ["real_delays", "Capture real delays (otherwise 80 ms)"],
] as const;

export function RecordingPanel({ settings, update, disabled }: PanelProps) {
  const row = `${lineStyle} justify-between`;
  return (
    <Panel title="Recording" subtitle="What gets captured" icon={<Circle />}>
      {TOGGLES.map(([name, label]) => (
        <label key={name} className={row}>{label}
          <Switch disabled={disabled} checked={settings[name]} onCheckedChange={(on) => update({ [name]: on })} />
        </label>
      ))}
      <label className={row}>Movement detail
        <NativeSelect disabled={disabled || !settings.capture_moves} value={settings.stops_only ? "stops" : "full"}
          onChange={(e) => update({ stops_only: e.target.value === "stops" })}>
          <NativeSelectOption value="full">Full path</NativeSelectOption>
          <NativeSelectOption value="stops">Start and stops only</NativeSelectOption>
        </NativeSelect>
      </label>
    </Panel>
  );
}
