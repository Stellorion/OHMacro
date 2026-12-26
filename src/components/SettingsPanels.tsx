// The Playback, Recording, Hotkeys and Options cards.
import { Settings } from "../types/macro-events";
import { useSettings } from "../hooks/useSettings";
import { PlaybackPanel } from "./PlaybackPanel";
import { RecordingPanel } from "./RecordingPanel";
import { HotkeyPanel } from "./HotkeyPanel";
import { OptionsPanel } from "./OptionsPanel";

export type PanelProps = { settings: Settings; disabled: boolean; update: (changes: Partial<Settings>) => void };

export function SettingsPanels({ store, disabled }: { store: ReturnType<typeof useSettings>; disabled: boolean }) {
  const { settings, update, message, busy, runProfile } = store;
  if (!settings) return null;
  const props = { settings, update, disabled };
  return (
    <>
      <PlaybackPanel {...props} />
      <RecordingPanel {...props} />
      <HotkeyPanel {...props} />
      <OptionsPanel {...props} message={message} runProfile={runProfile} busy={busy} />
    </>
  );
}
