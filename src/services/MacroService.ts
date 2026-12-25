// One function per backend command.
import { invoke } from "@tauri-apps/api/core";
import { MacroEvent, Settings } from "../types/macro-events";

export const MacroService = {
    togglePlay: () => invoke<boolean>("toggle_play"),
    toggleRecord: () => invoke<boolean>("toggle_record"),
    recordReplace: () => invoke<boolean>("record_replace"),
    setEvents: (events: MacroEvent[]) => invoke("set_events", { events }),
    getSettings: () => invoke<Settings>("get_settings"),
    setSettings: (settings: Settings) => invoke("set_settings", { settings }),
    exportProfile: () => invoke<string>("export_profile"),
    importProfile: () => invoke<string>("import_profile"),
    pauseHotkeys: (paused: boolean) => invoke("pause_hotkeys", { paused }),
    getMacroEvents: () => invoke<MacroEvent[]>("macro_events"),
}