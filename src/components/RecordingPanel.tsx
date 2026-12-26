import { Circle } from "lucide-react";
// What gets captured while recording.
import { Dropdown } from "./Dropdown";
import { Switch } from "./common/Switch";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

const FULL = "Full path";
const STOPS = "Start and stops only";

const TOGGLES = [
  ["capture_clicks", "Mouse clicks and scroll"],
  ["capture_moves", "Mouse movement"],
  ["capture_keys", "Keyboard input"],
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
        <Dropdown label="Movement detail" disabled={disabled || !settings.capture_moves}
          value={settings.stops_only ? STOPS : FULL} options={[FULL, STOPS]}
          onChange={(choice) => update({ stops_only: choice === STOPS })} />
      </label>
    </Panel>
  );
}
