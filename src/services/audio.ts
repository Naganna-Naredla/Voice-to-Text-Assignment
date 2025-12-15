import { sendAudio } from "./deepgram";

let audioContext: AudioContext | null = null;
let processor: ScriptProcessorNode | null = null;

export async function startAudio() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  audioContext = new AudioContext({ sampleRate: 16000 });
  const source = audioContext.createMediaStreamSource(stream);

  processor = audioContext.createScriptProcessor(4096, 1, 1);

  processor.onaudioprocess = (event) => {
    const input = event.inputBuffer.getChannelData(0);
    const pcm = new Int16Array(input.length);

    for (let i = 0; i < input.length; i++) {
      pcm[i] = input[i] * 0x7fff;
    }

    sendAudio(pcm.buffer);
  };

  source.connect(processor);
  processor.connect(audioContext.destination);
}

export function stopAudio() {
  if (processor) {
    processor.disconnect();
    processor = null;
  }

  if (audioContext) {
    if (audioContext.state !== "closed") {
      audioContext.close();
    }
    audioContext = null;
  }
}
