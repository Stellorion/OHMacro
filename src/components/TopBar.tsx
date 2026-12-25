// Status, Record and Play buttons, and the replace question.
import { Button } from "./common/Button";
import { Circle, Play, Square } from "lucide-react";
import { Panel, lineStyle } from "./common/Panel";

type Props = {
  isPlaying: boolean; isRecording: boolean; isAsking: boolean;
  onPlay: () => void; onRecord: () => void; onKeep: () => void; onReplace: () => void;
};

export function TopBar(p: Props) {
  return (
    <Panel title={p.isRecording ? "Recording" : p.isPlaying ? "Playing" : "Ready"}
      action={
        <div className="flex gap-2">
          <Button variant="outline" onClick={p.onRecord} disabled={p.isPlaying}>
            {p.isRecording ? <Square size={16} /> : <Circle size={16} className="fill-app-red text-app-red" />}
            {p.isRecording ? "Stop" : "Record"} <kbd>Ctrl+F9</kbd>
          </Button>
          <Button variant="outline" onClick={p.onPlay} disabled={p.isRecording}>
            {p.isPlaying ? <Square size={16} /> : <Play size={16} />}
            {p.isPlaying ? "Stop" : "Play"} <kbd>Ctrl+F10</kbd>
          </Button>
        </div>
      }>
      {p.isAsking && (
        <div role="alert" className={lineStyle}>
          <span className="flex-1">Recording will replace your current macro.</span>
          <Button variant="outline" onClick={p.onKeep}>Keep macro</Button>
          <Button variant="destructive" onClick={p.onReplace}>Replace and record</Button>
        </div>
      )}
    </Panel>
  );
}
