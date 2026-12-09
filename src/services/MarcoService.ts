import { invoke } from "@tauri-apps/api/core";
import { MacroEvent } from "../types/macro-events";

export const MacroService = {
    toggleMacro: () => invoke<boolean>("toggle_macro"),
    toggleRecord: () => invoke<boolean>("toggle_record"),
    getMacroEvents: () => invoke<MacroEvent[]>("macro_events"),
}