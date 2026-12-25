// Edits the selected action.
import { Button } from "./common/Button";
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
import { Copy, SlidersHorizontal, Trash2 } from "lucide-react";
import { newActions } from "../lib/newActions";
import { UnitInput } from "./UnitInput";
import { Switch } from "./common/Switch";
import { ToggleGroup, ToggleGroupItem } from "./common/ToggleGroup";
import { KeyInput } from "./KeyInput";
import { Row } from "../lib/group";
import { MacroEvent } from "../types/macro-events";
import { Panel, lineStyle } from "./common/Panel";

type Props = { number: number; total: number; events: MacroEvent[]; row?: Row; disabled: boolean; onSave: (events: MacroEvent[]) => void };

export function Inspector({ number, total, events, row, disabled, onSave }: Props) {
  if (!row) return <Panel title="Inspector"><p className={lineStyle}>Select a row to edit it.</p></Panel>;

  const inRow = (i: number) => row.indices.includes(i);
  const after = row.indices[row.indices.length - 1] + 1;
  const kind: any = events[row.start].kind;

  // apply changes to every raw event inside this row
  const editKind = (changes: object) =>
    onSave(events.map((e, i) => (inRow(i) ? { ...e, kind: { ...e.kind, ...changes } as MacroEvent["kind"] } : e)));

  // press the keys in order, then release them in reverse
  const setKeys = (keys: string[]) => {
    const kinds = [
      ...keys.map((key) => ({ type: "KeyDown" as const, key })),
      ...[...keys].reverse().map((key) => ({ type: "KeyUp" as const, key })),
    ];
    if (kinds.length === row.indices.length) {
      // same size: change the keys in place and keep the timing
      return onSave(events.map((e, i) => (inRow(i) ? { ...e, kind: kinds[row.indices.indexOf(i)] } : e)));
    }
    const added = kinds.map((k) => ({ ...events[row.start], kind: k }));
    const rest = events.slice(row.start).filter((_, i) => !inRow(i + row.start));
    onSave([...events.slice(0, row.start), ...added, ...rest]);
  };

  // edit the whole row's first delay, or switch every event in it on and off
  const patch = (changes: Partial<MacroEvent>, ids: number[]) =>
    onSave(events.map((e, i) => (ids.includes(i) ? { ...e, ...changes } : e)));

  // swap the action for another one, keeping position, button and timing
  const changeAction = (label: string) => {
    const old = { x: kind.x, y: kind.y, button: kind.button };
    const added = newActions[label]().map((e) => {
      const next: any = { ...e.kind };
      Object.entries(old).forEach(([k, v]) => { if (k in next && v !== undefined) next[k] = v; });
      return { ...events[row.start], kind: next };
    });
    const rest = events.slice(row.start).filter((_, i) => !inRow(i + row.start));
    onSave([...events.slice(0, row.start), ...added, ...rest]);
  };

  const numberLine = (label: string, name: string) => name in kind && row.action !== "Mouse path" && (
    <label className={`${lineStyle} justify-between`}>{label}
      <UnitInput label={label} suffix={name === "ms" ? "ms" : undefined} disabled={disabled}
        value={kind[name]} onChange={(value) => editKind({ [name]: value })} />
    </label>
  );

  return (
    <Panel title="Inspector" icon={<SlidersHorizontal />} subtitle={`Event ${number} of ${total}`} action={
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={disabled}
          onClick={() => onSave([...events.slice(0, after), ...row.indices.map((i) => events[i]), ...events.slice(after)])}><Copy /> Duplicate</Button>
        <Button variant="destructive" size="sm" disabled={disabled}
          onClick={() => onSave(events.filter((_, i) => !inRow(i)))}><Trash2 /> Delete</Button>
      </div>
    }>
      <label className={`${lineStyle} justify-between`}>Action
        <NativeSelect disabled={disabled || row.action === "Mouse path"} value={row.action} onChange={(e) => changeAction(e.target.value)}>
          {[...new Set([row.action, ...Object.keys(newActions)])].map((a) => <NativeSelectOption key={a}>{a}</NativeSelectOption>)}
        </NativeSelect>
      </label>
      <label className={`${lineStyle} justify-between`}>Enabled
        <Switch disabled={disabled} checked={row.indices.every((i) => events[i].enabled)}
          onCheckedChange={(on) => patch({ enabled: on === true }, row.indices)} />
      </label>
      {"x" in kind && row.action !== "Mouse path" && (
        <div className={`${lineStyle} justify-between`}>Coordinates
          <div className="flex gap-2">
            {(["x", "y"] as const).map((axis) => (
              <UnitInput key={axis} label={axis} prefix={axis.toUpperCase()} disabled={disabled}
                value={kind[axis]} onChange={(value) => editKind({ [axis]: value })} />
            ))}
          </div>
        </div>
      )}
      {numberLine("Scroll amount", "delta")}
      {numberLine("Wait (ms)", "ms")}
      {"button" in kind && (
        <div className={`${lineStyle} justify-between`}>Button
          <ToggleGroup variant="outline" disabled={disabled} value={[kind.button]}
            onValueChange={(value) => value[0] && editKind({ button: value[0] })}>
            {["Left", "Middle", "Right"].map((b) => <ToggleGroupItem key={b} value={b}>{b}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      )}
      {"key" in kind && (
        <label className={`${lineStyle} justify-between`}>Key
          <KeyInput value={row.details} disabled={disabled} onCommit={setKeys} />
        </label>
      )}
      <div className={`${lineStyle} justify-between`}>
        <div>Delay before<p className="text-xs text-app-text-muted">Time since the previous event</p></div>
        <UnitInput label="Delay before" suffix="ms" min={0} disabled={disabled} value={events[row.start].delayMs}
          onChange={(delayMs) => patch({ delayMs }, [row.start])} />
      </div>
    </Panel>
  );
}
