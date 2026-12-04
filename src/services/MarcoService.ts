import { invoke } from "@tauri-apps/api/core";

export const MacroService = {
    toggleMacro: () => invoke<boolean>("toggle_macro"),
    toggleRecord: () => invoke<boolean>("toggle_record"),
}