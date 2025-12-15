import { useState } from "react";
import { startDeepgram, stopDeepgram } from "./services/deepgram";
import { startAudio, stopAudio } from "./services/audio";
import "./index.css";

type Status = "idle" | "recording" | "paused";

function App() {
  const [status, setStatus] = useState<Status>("idle");
  const [finalText, setFinalText] = useState("");
  const [interimText, setInterimText] = useState("");

  const startSession = () => {
    if (status !== "idle") return;

    setFinalText("");
    setInterimText("");

    startDeepgram(
      async () => {
        await startAudio();
        setStatus("recording");
      },
      (text, isFinal) => {
        if (isFinal) {
          setFinalText((prev) => prev + " " + text);
          setInterimText("");
        } else {
          setInterimText(text);
        }
      },
      console.error
    );
  };

  const pauseSession = () => {
    if (status !== "recording") return;

    stopAudio();
    setStatus("paused");
  };

  const resumeSession = async () => {
    if (status !== "paused") return;

    await startAudio();
    setStatus("recording");
  };

  const stopSession = () => {
    if (status === "idle") return;

    stopAudio();
    stopDeepgram();
    setStatus("idle");
    setInterimText("");
  };

  return (
    <div className="app">
      <h2>Voice to Text</h2>

      {/* Media controls */}
      <div className="controls">
        {status === "idle" && (
          <button onClick={startSession}>▶️ Play</button>
        )}

        {status === "recording" && (
          <button onClick={pauseSession}>⏸️ Pause</button>
        )}

        {status === "paused" && (
          <button onClick={resumeSession}>▶️ Resume</button>
        )}

        {(status === "recording" || status === "paused") && (
          <button onClick={stopSession}>⏹️ Stop</button>
        )}
      </div>

      {/* Hold-to-talk (independent) */}
      <button
        className="hold-btn"
        onMouseDown={startSession}
        onMouseUp={stopSession}
        onMouseLeave={stopSession}
      >
        Hold to Talk
      </button>

      <textarea
        value={finalText + (interimText ? " " + interimText : "")}
        readOnly
        rows={6}
      />
    </div>
  );
}

export default App;
