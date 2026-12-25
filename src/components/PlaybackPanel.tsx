// Repeat mode, loop delay and speed.
import { Repeat } from "lucide-react";
import { Playback } from "../types/macro-events";
import { UnitInput } from "./UnitInput";
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
import { ToggleGroup, ToggleGroupItem } from "./common/ToggleGroup";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

export function PlaybackPanel({ settings, update: save }: PanelProps) {
  const { playback } = settings;
  const update = (changes: Partial<Playback>) => save({ playback: { ...playback, ...changes } });
  // repeat: 0 = loop, 1 = once, 2 or more = that many times
  const mode = playback.repeat === 0 ? "Loop" : playback.repeat === 1 ? "Once" : "Times";
  const counts: Record<string, number> = { Once: 1, Times: 3, Loop: 0 };
  const row = `${lineStyle} justify-between`;

  return (
    <Panel title="Playback" subtitle="Repeat and timing" icon={<Repeat />}>
      <div className={row}>Repeat
        <ToggleGroup variant="outline" value={[mode]} onValueChange={(v) => v[0] && update({ repeat: counts[v[0]] })}>
          {Object.keys(counts).map((name) => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div className={row}>Repeat count
        <UnitInput label="Repeat count" suffix="×" min={2} disabled={mode !== "Times"}
          value={mode === "Times" ? playback.repeat : 3} onChange={(repeat) => update({ repeat })} />
      </div>
      <div className={row}>Delay between loops
        <UnitInput label="Delay between loops" suffix="ms" min={0} disabled={mode === "Once"}
          value={playback.gapMs} onChange={(gapMs) => update({ gapMs })} />
      </div>
      <label className={row}>Speed
        <NativeSelect value={playback.speed} onChange={(e) => update({ speed: +e.target.value })}>
          {[0.5, 1, 1.5, 2, 4].map((s) => <NativeSelectOption key={s} value={s}>{s}×</NativeSelectOption>)}
        </NativeSelect>
      </label>
    </Panel>
  );
}
