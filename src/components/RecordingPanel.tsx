// How the mouse is recorded.
import { useEffect, useState } from "react";
import { MacroService } from "../services/MacroService";
import { NativeSelect, NativeSelectOption } from "./common/NativeSelect";
import { Panel, lineStyle } from "./common/Panel";

export function RecordingPanel({ disabled }: { disabled: boolean }) {
  const [stopsOnly, setStopsOnly] = useState(false);
  useEffect(() => { MacroService.getStopsOnly().then(setStopsOnly); }, []);

  const change = (value: boolean) => {
    setStopsOnly(value);
    MacroService.setStopsOnly(value);
  };

  return (
    <Panel title="Recording">
      <label className={`${lineStyle} justify-between`}>Mouse movement
        <NativeSelect disabled={disabled} value={stopsOnly ? "stops" : "full"}
          onChange={(e) => change(e.target.value === "stops")}>
          <NativeSelectOption value="full">Full path</NativeSelectOption>
          <NativeSelectOption value="stops">Start and stops only</NativeSelectOption>
        </NativeSelect>
      </label>
    </Panel>
  );
}
