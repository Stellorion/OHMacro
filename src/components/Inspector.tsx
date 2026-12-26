// Edits the selected action.
import { Button } from "./common/Button";
import { ActionIcon } from "./ActionIcon";
import { Dropdown } from "./Dropdown";
import { Copy, SlidersHorizontal, Trash2 } from "lucide-react";
import { newActions } from "../lib/newActions";
import { swapAction } from "../lib/swapAction";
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
    // one key, possibly held with repeats: rename it and keep the timing
    const names = new Set(row.indices.map((i) => (events[i].kind as { key: string }).key));
    if (keys.length === 1 && names.size === 1) {
      return onSave(events.map((e, i) => (inRow(i) ? { ...e, kind: { ...e.kind, key: keys[0] } as MacroEvent["kind"] } : e)));
    }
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

  const changeAction = (label: string) => onSave(swapAction(events, row, label));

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
        <Dropdown label="Action" value={row.action} disabled={disabled || row.action === "Mouse path"}
          options={[...new Set([...Object.keys(newActions), row.action])]}
          icon={(action) => <ActionIcon action={action} />} onChange={changeAction} />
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
      {kind.type === "Wait" && (
        <div className={`${lineStyle} justify-between`}>Wait time
          <UnitInput label="Wait time" suffix="ms" min={0} disabled={disabled} value={kind.ms}
            onChange={(ms) => patch({ delayMs: 0, kind: { type: "Wait", ms } }, [row.start])} />
        </div>
      )}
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
      {kind.type !== "Wait" && (
        <div className={`${lineStyle} justify-between`}>
          <div>Delay before<p className="text-xs text-app-text-muted">Time since the previous event</p></div>
          <UnitInput label="Delay before" suffix="ms" min={0} disabled={disabled} value={events[row.start].delayMs}
            onChange={(delayMs) => patch({ delayMs }, [row.start])} />
        </div>
      )}
    </Panel>
  );
}