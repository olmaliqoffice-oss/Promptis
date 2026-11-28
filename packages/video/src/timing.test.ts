import { describe, expect, test } from 'vitest';
import { estimateSpeechSeconds, sceneFrames, sceneStarts, styleForTemplate, subtitleChunks, totalFrames } from './timing';

describe('timing', () => {
  test('scene frames use a minimum length', () => {
    expect(sceneFrames(2, 30)).toBe(60);
    expect(sceneFrames(0.2, 30)).toBe(45);
  });

  test('total frames and starts accumulate scenes', () => {
    const scenes = [{ durationS: 2 }, { durationS: 3 }] as never;
    expect(totalFrames({ scenes })).toBe(150);
    expect(sceneStarts({ scenes })).toEqual([0, 60]);
  });

  test('subtitle chunks are timed by word count and cover the scene', () => {
    const c = subtitleChunks('bir ikki uch tort besh olti yetti', 4, 3, 0.5);
    expect(c.map((x) => x.text)).toEqual(['bir ikki uch', 'tort besh olti', 'yetti']);
    expect(c[0]!.startS).toBe(0);
    // 7 words over 3.5 s -> 0.5 s per word
    expect(c[1]!.startS).toBeCloseTo(1.5);
    expect(c[0]!.words[1]!.startS).toBeCloseTo(0.5);
    expect(c[2]!.endS).toBe(4);
  });

  test('empty voiceover gives no subtitles', () => {
    expect(subtitleChunks('   ', 3)).toEqual([]);
  });

  test('speech estimate: 150 wpm, faster speed shortens', () => {
    expect(estimateSpeechSeconds('a b c d e')).toBeCloseTo(2);
    expect(estimateSpeechSeconds('a b c d e', 2)).toBeCloseTo(1);
  });

  test('style mapping by category, slug and explicit setting', () => {
    expect(styleForTemplate({ category: 'reklama' })).toBe('product');
    expect(styleForTemplate({ category: 'matnli', slug: 'jonli-matnli-kinetic' })).toBe('kinetic');
    expect(styleForTemplate({ category: 'matnli', slug: 'oddiy-infografika' })).toBe('flat');
    expect(styleForTemplate({ category: 'kino' })).toBe('cinematic');
    expect(styleForTemplate({ category: 'multik' })).toBe('flat');
    expect(styleForTemplate({ category: 'reklama', style: { composition: 'cinematic' } })).toBe('cinematic');
  });
});
