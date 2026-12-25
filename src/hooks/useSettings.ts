// Loads the settings and saves every change.
import { useEffect, useState } from "react";
import { MacroService } from "../services/MacroService";
import { Settings } from "../types/macro-events";

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => { MacroService.getSettings().then(setSettings); }, []);

  const update = async (changes: Partial<Settings>) => {
    if (!settings) return;
    try {
      await MacroService.setSettings({ ...settings, ...changes });
      setMessage("");
    } catch (error) {
      setMessage(String(error));
    }
    // show what the backend actually kept
    setSettings(await MacroService.getSettings());
  };

  // run an import or export, show its result, then reload the settings
  const runProfile = async (action: () => Promise<string>) => {
    try {
      setMessage(await action());
    } catch (error) {
      setMessage(String(error));
    }
    setSettings(await MacroService.getSettings());
  };

  return { settings, update, message, runProfile };
}
