import { Download, Settings2, Upload } from "lucide-react";
// Profile import/export and the system tray option.
import { MacroService } from "../services/MacroService";
import { Button } from "./common/Button";
import { Spinner } from "./common/Spinner";
import { Switch } from "./common/Switch";
import { Panel, lineStyle } from "./common/Panel";
import { PanelProps } from "./SettingsPanels";

const hint = "text-xs font-normal text-app-text-muted";

type Props = PanelProps & { message: string; busy: "import" | "export" | null;
  runProfile: (name: "import" | "export", action: () => Promise<string>) => void;
};

export function OptionsPanel({ settings, update, disabled, message, busy, runProfile }: Props) {
  return (
    <Panel icon={<Settings2 />} title={
      <>Options <span role="status" className="ml-2 text-xs font-normal normal-case text-app-text-muted">{message}</span></>
    }>
      <div className={`${lineStyle} justify-between`}>
        <div>Profile<p className={hint}>Save or load settings and events</p></div>
        <div className="flex gap-2">
          <Button className="bg-app-bg hover:bg-app-surface border border-app-border" disabled={disabled || !!busy} onClick={() => runProfile("import", MacroService.importProfile)}>
            {busy === "import" ? <Spinner /> : <Upload />} Import</Button>
          <Button className="bg-app-bg hover:bg-app-surface border border-app-border" disabled={!!busy} onClick={() => runProfile("export", MacroService.exportProfile)}>
            {busy === "export" ? <Spinner /> : <Download />} Export</Button>
        </div>
      </div>
      <label className={`${lineStyle} justify-between`}>
        <div>Ask before replacing<p className={hint}>When off, Record overwrites your macro straight away</p></div>
        <Switch checked={settings.ask_before_replace} onCheckedChange={(on) => update({ ask_before_replace: on })} />
      </label>
      <label className={`${lineStyle} justify-between`}>
        <div>Keep in system tray<p className={hint}>Closing the window hides it to the tray; hotkeys keep working</p></div>
        <Switch checked={settings.keep_in_tray} onCheckedChange={(on) => update({ keep_in_tray: on })} />
      </label>
    </Panel>
  );
}
