let socket: WebSocket | null = null;
let ready = false;

export function startDeepgram(
  onReady: () => void,
  onTranscript: (text: string, isFinal: boolean) => void,
  onError: (err: string) => void
) {
  socket = new WebSocket(
    "wss://api.deepgram.com/v1/listen?" +
      "model=nova-3&language=en&" +
      "encoding=linear16&sample_rate=16000&channels=1&" +
      "interim_results=true&endpointing=300&smart_format=true",
    ["token", import.meta.env.VITE_DEEPGRAM_API_KEY]
  );

  socket.onopen = () => {
    ready = true;
    onReady();
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    const alternative = data.channel?.alternatives?.[0];
    if (!alternative) return;

    const transcript = alternative.transcript;
    const isFinal = data.is_final === true;

    if (transcript) {
      onTranscript(transcript, isFinal);
    }
  };

  socket.onerror = () => {
    onError("Deepgram connection error");
  };
}

export function sendAudio(buffer: ArrayBuffer) {
  if (socket && ready && socket.readyState === WebSocket.OPEN) {
    socket.send(buffer);
  }
}

export function stopDeepgram() {
  if (socket) {
    socket.close();
    socket = null;
    ready = false;
  }
}
