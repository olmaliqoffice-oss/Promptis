import {
  AiProviderError,
  type TTS,
  type TtsRequest,
  type TtsResult,
  type VideoAI,
  type VideoRequest,
  type VideoResult,
} from '../types';

type FetchFn = typeof fetch;

async function ensureOk(provider: string, res: Response): Promise<void> {
  if (res.ok) return;
  // Status only: provider error bodies can echo request data.
  throw new AiProviderError(provider, `HTTP ${res.status}`);
}

/** ElevenLabs text-to-speech (MP3 128 kbps). */
export class ElevenLabsTTS implements TTS {
  readonly provider = 'elevenlabs';
  readonly model = 'eleven_multilingual_v2';
  constructor(
    private readonly apiKey: string,
    private readonly fetchFn: FetchFn = fetch,
  ) {}

  async speak(req: TtsRequest): Promise<TtsResult> {
    const res = await this.fetchFn(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(req.voiceId)}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'xi-api-key': this.apiKey, accept: 'audio/mpeg' },
        body: JSON.stringify({
          text: req.text,
          model_id: this.model,
          voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: Math.min(1.2, Math.max(0.7, req.speed ?? 1)) },
        }),
      },
    );
    await ensureOk(this.provider, res);
    const buffer = Buffer.from(await res.arrayBuffer());
    // CBR 128 kbps -> bytes * 8 / 128000
    const durationS = Math.max(0.5, Math.round(((buffer.length * 8) / 128_000) * 10) / 10);
    return { buffer, mime: 'audio/mpeg', ext: 'mp3', durationS, model: this.model };
  }
}

/** fal.ai queue API (image-to-video). Polls until done (max ~6 min). */
export class FalVideoAI implements VideoAI {
  readonly provider = 'fal';
  constructor(
    private readonly key: string,
    private readonly model: string,
    private readonly fetchFn: FetchFn = fetch,
    private readonly pollMs = 3000,
  ) {}

  async generate(req: VideoRequest): Promise<VideoResult> {
    const headers = { 'content-type': 'application/json', authorization: `Key ${this.key}` };
    const duration = req.durationS <= 5 ? '5' : '10';
    const submit = await this.fetchFn(`https://queue.fal.run/${this.model}`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: req.prompt,
        duration,
        aspect_ratio: req.format ?? '9:16',
        ...(req.image ? { image_url: `data:${req.image.mime};base64,${req.image.buffer.toString('base64')}` } : {}),
      }),
    });
    await ensureOk(this.provider, submit);
    const { status_url, response_url } = (await submit.json()) as { status_url: string; response_url: string };
    for (let i = 0; i < 120; i++) {
      await new Promise((r) => setTimeout(r, this.pollMs));
      const st = await this.fetchFn(status_url, { headers });
      await ensureOk(this.provider, st);
      const { status } = (await st.json()) as { status: string };
      if (status === 'COMPLETED') break;
      if (status === 'FAILED' || status === 'ERROR') throw new AiProviderError(this.provider, 'generation failed');
      if (i === 119) throw new AiProviderError(this.provider, 'timed out');
    }
    const out = await this.fetchFn(response_url, { headers });
    await ensureOk(this.provider, out);
    const result = (await out.json()) as { video?: { url: string } };
    if (!result.video?.url) throw new AiProviderError(this.provider, 'no video url');
    const file = await this.fetchFn(result.video.url);
    await ensureOk(this.provider, file);
    return { buffer: Buffer.from(await file.arrayBuffer()), mime: 'video/mp4', ext: 'mp4', durationS: Number(duration), model: this.model };
  }
}
