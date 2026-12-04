import "./App.css";
import { useMacro } from "./hooks/useMacro";
import { Play, Square, Circle } from "lucide-react";
import { Button } from "./components/common/Button";

function App() {
  const { isRunning, isRecording, toggleMacro, toggleRecord } = useMacro();

  return (
    <main>
      <h1 className="">OHMacro</h1>
      <Button
        onClick={toggleMacro}
        className={"bg-app-surface text-app-text-primary"}
      >
        {isRunning ? (
          <>
            <Square data-icon="inline-start" className="fill-current" /> Stop
          </>
        ) : (
          <>
            <Play data-icon="inline-start" className="fill-current" /> Play
          </>
        )}
      </Button>
      <Button
        onClick={toggleRecord}
        className={"bg-app-surface text-app-text-primary"}
      >
        {isRecording ? (
          <>
            <Square data-icon="inline-start" className="fill-current" /> Stop
          </>
        ) : (
          <>
            <Circle data-icon="inline-start" className="fill-current" /> Record
          </>
        )}
      </Button>
    </main>
  );
}

export default App;
