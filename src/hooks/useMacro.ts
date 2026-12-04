import { MacroService } from "../services/MarcoService";
import { useMacroStore } from "../store/useMacroStore";

export const useMacro = () => {
    const isRunning = useMacroStore((state) => state.isRunning)
    const setRunningState = useMacroStore((state) => state.setRunningState)
    const isRecording = useMacroStore((state) => state.isRecording)
    const setRecordingState = useMacroStore((state) => state.setRecordingState)

    const toggleMacro = async () => {
        try {
            const isRunningNow = await MacroService.toggleMacro();
            setRunningState(isRunningNow);
        } catch (error) {
            console.log("Unable to toggle the Macro:", error);
        }
    }
    const toggleRecord = async () => {
        try {
            const isRecordingNow = await MacroService.toggleRecord();
            setRecordingState(isRecordingNow);
        } catch (error) {
            console.log("Unable to toggle the Macro:", error);
        }
    }

    return { isRunning, isRecording, toggleMacro, toggleRecord}
}