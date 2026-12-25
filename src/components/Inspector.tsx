// Edits the selected action.
import { Button } from "./common/Button";
import { Input } from "./common/Input";
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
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

  const numberLine = (label: string, name: string) => name in kind && row.action !== "Mouse path" && (
    <label className={`${lineStyle} justify-between`}>{label}
      <Input type="number" className="w-24" disabled={disabled} value={kind[name]}
        onChange={(e) => editKind({ [name]: Math.round(+e.target.value) })} />
    </label>
  );

  return (
    <Panel title="Inspector" subtitle={`Event ${number} of ${total}`} action={
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={disabled}
          onClick={() => onSave([...events.slice(0, after), ...row.indices.map((i) => events[i]), ...events.slice(after)])}>Duplicate</Button>
        <Button variant="destructive" size="sm" disabled={disabled}
          onClick={() => onSave(events.filter((_, i) => !inRow(i)))}>Delete</Button>
      </div>
    }>
      {numberLine("X", "x")}
      {numberLine("Y", "y")}
      {numberLine("Scroll amount", "delta")}
      {numberLine("Wait (ms)", "ms")}
      {"button" in kind && (
        <label className={`${lineStyle} justify-between`}>Button
          <NativeSelect disabled={disabled} value={kind.button} onChange={(e) => editKind({ button: e.target.value })}>
            {["Left", "Middle", "Right"].map((b) => <NativeSelectOption key={b}>{b}</NativeSelectOption>)}
          </NativeSelect>
        </label>
      )}
      {"key" in kind && (
        <label className={`${lineStyle} justify-between`}>Key
          <KeyInput value={row.details} disabled={disabled} onCommit={setKeys} />
        </label>
      )}
    </Panel>
  );
}
