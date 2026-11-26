import type { Config } from '../config';
import { MockImageAI, MockModeration, MockTextAI, MockTTS, MockVideoAI } from './mock/mock-providers';
import { AnthropicModeration, AnthropicTextAI } from './providers/anthropic';
import { GEMINI_DEFAULTS, GeminiImageAI, GeminiModeration, GeminiTextAI, GeminiTTS } from './providers/gemini';
import { ElevenLabsTTS, FalVideoAI } from './providers/media-providers';
import type { AiProviders } from './types';

type AiConfig = Pick<Config, 'ai'>;

/**
 * Picks a real adapter per capability when its key is configured, else the mock:
 *   text        Anthropic > Gemini > mock
 *   moderation  same provider as text
 *   image       Gemini > mock
 *   tts         ElevenLabs > Gemini > mock
 *   video       fal > mock
 * `forceMock: true` (tests) ignores all keys.
 */
export function createAiProviders(config: AiConfig, opts: { forceMock?: boolean } = {}): AiProviders {
  const c = config.ai;
  const k: Partial<Config['ai']> = opts.forceMock ? {} : c;
  const models = {
    text: c.geminiTextModel ?? GEMINI_DEFAULTS.text,
    image: c.geminiImageModel ?? GEMINI_DEFAULTS.image,
    tts: c.geminiTtsModel ?? GEMINI_DEFAULTS.tts,
  };

  let text: AiProviders['text'];
  let moderation: AiProviders['moderation'];
  if (k.anthropicApiKey) {
    const a = new AnthropicTextAI(k.anthropicApiKey);
    text = a;
    moderation = new AnthropicModeration(a);
  } else if (k.geminiApiKey) {
    const g = new GeminiTextAI(k.geminiApiKey, models.text);
    text = g;
    moderation = new GeminiModeration(g);
  } else {
    text = new MockTextAI();
    moderation = new MockModeration();
  }

  return {
    text,
    moderation,
    image: k.geminiApiKey ? new GeminiImageAI(k.geminiApiKey, models.image) : new MockImageAI(),
    tts: k.elevenlabsApiKey ? new ElevenLabsTTS(k.elevenlabsApiKey) : k.geminiApiKey ? new GeminiTTS(k.geminiApiKey, models.tts) : new MockTTS(),
    video: k.falKey ? new FalVideoAI(k.falKey, c.falVideoModel) : new MockVideoAI(),
  };
}
