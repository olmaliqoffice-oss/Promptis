import type { CSSProperties } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, SERIF } from './theme';
import { subtitleChunks } from './timing';
import type { SubtitlePosition, SubtitleStyle } from './types';

/**
 * Scene-relative subtitles cut from the voiceover (timed by word count). Five looks from the
 * Stitch "Musiqa va subtitr" screen: Karaoke, Qalin, Quti, Minimal, Kino.
 */
export function Subtitles({
  voiceover,
  durationS,
  style,
  position,
  accent = C.sunflower,
}: {
  voiceover: string;
  durationS: number;
  style: SubtitleStyle;
  position: SubtitlePosition;
  accent?: string;
}) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const u = width / 1080;
  const t = frame / fps;
  const chunks = subtitleChunks(voiceover, durationS, style === 'cinema' || style === 'minimal' ? 6 : 4);
  const chunk = chunks.find((c) => t >= c.startS && t < c.endS) ?? (t >= (chunks.at(-1)?.endS ?? 0) ? undefined : chunks[0]);
  if (!chunk) return null;

  const local = frame - Math.round(chunk.startS * fps);
  const pop = spring({ frame: local, fps, config: { damping: 18, stiffness: 220 }, durationInFrames: 8 });

  const justify: CSSProperties['justifyContent'] = position === 'top' ? 'flex-start' : position === 'center' ? 'center' : 'flex-end';
  const pad = position === 'bottom' ? 260 * u : position === 'top' ? 200 * u : 0;

  const wrap: CSSProperties = {
    justifyContent: justify,
    alignItems: 'center',
    paddingBottom: position === 'bottom' ? pad : 0,
    paddingTop: position === 'top' ? pad : 0,
    paddingLeft: 70 * u,
    paddingRight: 70 * u,
    pointerEvents: 'none',
  };

  const text: CSSProperties = { fontFamily: FONT, textAlign: 'center', margin: 0, lineHeight: 1.18 };

  if (style === 'karaoke') {
    return (
      <AbsoluteFill style={wrap}>
        <p style={{ ...text, fontSize: 66 * u, fontWeight: 800, background: 'rgba(31,27,22,0.62)', padding: `${14 * u}px ${28 * u}px`, borderRadius: 22 * u, scale: String(0.92 + 0.08 * pop) }}>
          {chunk.words.map((w, i) => {
            const active = t >= w.startS && t < w.endS;
            const spoken = t >= w.endS;
            return (
              <span key={i} style={{ color: active ? accent : spoken ? '#FFFFFF' : 'rgba(255,255,255,0.6)' }}>
                {w.text}
                {i < chunk.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </p>
      </AbsoluteFill>
    );
  }
  if (style === 'bold') {
    return (
      <AbsoluteFill style={wrap}>
        <p
          style={{
            ...text,
            fontSize: 84 * u,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: -1 * u,
            color: '#fff',
            WebkitTextStroke: `${3 * u}px ${C.ink}`,
            textShadow: `0 ${6 * u}px ${18 * u}px rgba(0,0,0,0.55)`,
            scale: String(0.8 + 0.2 * pop),
          }}
        >
          {chunk.text}
        </p>
      </AbsoluteFill>
    );
  }
  if (style === 'box') {
    return (
      <AbsoluteFill style={wrap}>
        <p style={{ ...text, fontSize: 60 * u, fontWeight: 800, color: C.ink, background: accent, padding: `${12 * u}px ${24 * u}px`, borderRadius: 12 * u, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', translate: `0 ${(1 - pop) * 30 * u}px` }}>
          {chunk.text.toUpperCase()}
        </p>
      </AbsoluteFill>
    );
  }
  if (style === 'cinema') {
    return (
      <AbsoluteFill style={wrap}>
        <p style={{ ...text, fontFamily: SERIF, fontStyle: 'italic', fontSize: 54 * u, color: '#FFF6E0', textShadow: `0 ${2 * u}px ${10 * u}px rgba(0,0,0,0.8)`, opacity: interpolate(local, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) }}>
          {chunk.text}
        </p>
      </AbsoluteFill>
    );
  }
  // minimal
  return (
    <AbsoluteFill style={wrap}>
      <p style={{ ...text, fontSize: 50 * u, fontWeight: 400, letterSpacing: 4 * u, color: '#fff', textShadow: `0 ${2 * u}px ${8 * u}px rgba(0,0,0,0.7)`, opacity: interpolate(local, [0, 5], [0, 1], { extrapolateRight: 'clamp' }) }}>
        {chunk.text}
      </p>
    </AbsoluteFill>
  );
}
