// Repeat, loop, delay between loops and speed.
import { Switch } from "./common/Switch";
import { Input } from "./common/Input";
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
import { PanelProps } from "./SettingsPanels";
import { Playback } from "../types/macro-events";
import { Panel, lineStyle } from "./common/Panel";

export function PlaybackPanel({ settings, update: save }: PanelProps) {
  const { playback } = settings;
  const update = (changes: Partial<Playback>) => save({ playback: { ...playback, ...changes } });
  const row = `${lineStyle} justify-between`;

  return (
    <Panel title="Playback">
      <label className={row}>Loop until stopped
        <Switch checked={playback.repeat === 0}
          onCheckedChange={(on) => update({ repeat: on === true ? 0 : 1 })} />
      </label>
      <label className={row}>Repeat count
        <Input type="number" min={1} className="w-24" disabled={playback.repeat === 0}
          value={playback.repeat || 1} onChange={(e) => update({ repeat: Math.max(1, Math.round(+e.target.value)) })} />
      </label>
      <label className={row}>Delay between loops (ms)
        <Input type="number" min={0} className="w-24" value={playback.gapMs}
          onChange={(e) => update({ gapMs: Math.max(0, Math.round(+e.target.value)) })} />
      </label>
      <label className={row}>Speed
        <NativeSelect value={playback.speed} onChange={(e) => update({ speed: +e.target.value })}>
          {[0.5, 1, 1.5, 2, 4].map((s) => <NativeSelectOption key={s} value={s}>{s}×</NativeSelectOption>)}
        </NativeSelect>
      </label>
    </Panel>
  );
}
