export interface MacroTypes {
    isRunning: boolean;
    isRecording: boolean;

    setRunningState: (isRunning: boolean) => void;
    setRecordingState: (isRecording: boolean) => void;
}