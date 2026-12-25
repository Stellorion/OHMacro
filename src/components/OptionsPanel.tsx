import { Download, Settings2, Upload } from "lucide-react";
// Profile import/export and the system tray option.
import { MacroService } from "../services/MacroService";
import { Button } from "./common/Button";
import { Switch } from "./common/Switch";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

type Props = PanelProps & { message: string; runProfile: (action: () => Promise<string>) => void };

export function OptionsPanel({ settings, update, disabled, message, runProfile }: Props) {
  return (
    <Panel title="Options" icon={<Settings2 />}>
      <div className={`${lineStyle} justify-between`}>Profile
        <div className="flex gap-2">
          <Button variant="outline" disabled={disabled} onClick={() => runProfile(MacroService.importProfile)}><Upload /> Import</Button>
          <Button variant="outline" onClick={() => runProfile(MacroService.exportProfile)}><Download /> Export</Button>
        </div>
      </div>
      {message && <p role="status" className={`${lineStyle} break-all`}>{message}</p>}
      <label className={`${lineStyle} justify-between`}>Keep in system tray
        <Switch checked={settings.keep_in_tray} onCheckedChange={(on) => update({ keep_in_tray: on })} />
      </label>
    </Panel>
  );
}
