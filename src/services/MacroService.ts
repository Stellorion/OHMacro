// One function per backend command.
import { invoke } from "@tauri-apps/api/core";
import { MacroEvent, Playback } from "../types/macro-events";

export const MacroService = {
    togglePlay: () => invoke<boolean>("toggle_play"),
    toggleRecord: () => invoke<boolean>("toggle_record"),
    recordReplace: () => invoke<boolean>("record_replace"),
    setEvents: (events: MacroEvent[]) => invoke("set_events", { events }),
    getPlayback: () => invoke<Playback>("playback"),
    setPlayback: (playback: Playback) => invoke("set_playback", { playback }),
    getStopsOnly: () => invoke<boolean>("stops_only"),
    setStopsOnly: (value: boolean) => invoke("set_stops_only", { value }),
    getMacroEvents: () => invoke<MacroEvent[]>("macro_events"),
}