/** Words per minute used to estimate speech length (≈150 wpm at speed 1.0). */
export const WORDS_PER_MINUTE = 150;

export function estimateSpeechSeconds(text: string, speed = 1): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const s = ((words / WORDS_PER_MINUTE) * 60) / (speed > 0 ? speed : 1);
  return Math.max(1, Math.round(s * 10) / 10);
}

/**
 * 16-bit mono PCM WAV of `seconds` length: a very soft 220 Hz tone with fade in/out
 * (audible enough to prove the pipeline works, quiet enough not to annoy).
 */
export function makeWav(seconds: number, sampleRate = 22050): Buffer {
  const n = Math.max(1, Math.round(seconds * sampleRate));
  const data = Buffer.alloc(n * 2);
  const amp = 700;
  const fade = Math.min(n / 4, sampleRate * 0.2);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / fade, (n - 1 - i) / fade);
    const v = Math.round(Math.sin((2 * Math.PI * 220 * i) / sampleRate) * amp * env);
    data.writeInt16LE(v, i * 2);
  }
  return pcmToWav(data, sampleRate);
}

/** Wraps raw signed 16-bit little-endian PCM in a WAV header (Gemini TTS returns 24 kHz mono PCM). */
export function pcmToWav(pcm: Buffer, sampleRate: number, channels = 1): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'latin1');
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8, 'latin1');
  h.write('fmt ', 12, 'latin1');
  h.writeUInt32LE(16, 16); // PCM chunk size
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * channels * 2, 28); // byte rate
  h.writeUInt16LE(channels * 2, 32); // block align
  h.writeUInt16LE(16, 34); // bits
  h.write('data', 36, 'latin1');
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Duration of a PCM WAV produced by makeWav (reads the header). */
export function wavDurationSeconds(wav: Buffer): number {
  const byteRate = wav.readUInt32LE(28);
  const dataLen = wav.readUInt32LE(40);
  return dataLen / byteRate;
}
