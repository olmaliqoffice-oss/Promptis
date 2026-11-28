import { Video } from '@remotion/media';
import type { CSSProperties } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, MONO } from './theme';
import type { VideoScene } from './types';

/** Scene media: a still (slow Ken Burns zoom) or a muted AI clip, cover-fitted. */
export function SceneMedia({
  scene,
  zoom = [1.06, 1.16],
  pan = 0,
  style,
}: {
  scene: VideoScene;
  zoom?: [number, number];
  /** horizontal drift in % of width over the scene */
  pan?: number;
  style?: CSSProperties;
}) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fill: CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', ...style };
  if (scene.mediaType === 'video') return <Video src={scene.src} muted style={fill} />;
  return (
    <Img
      src={scene.src}
      style={{
        ...fill,
        scale: interpolate(frame, [0, durationInFrames], zoom, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.quad),
        }),
        translate: interpolate(frame, [0, durationInFrames], ['0% 0%', `${pan}% 0%`], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    />
  );
}

/** Spec §9: small "AI" corner badge on every video. */
export function AiBadge({ dark = true }: { dark?: boolean }) {
  const { width } = useVideoConfig();
  const u = width / 1080;
  return (
    <div
      style={{
        position: 'absolute',
        top: 48 * u,
        right: 48 * u,
        padding: `${8 * u}px ${18 * u}px`,
        borderRadius: 999,
        background: dark ? 'rgba(31,27,22,0.55)' : 'rgba(255,255,255,0.8)',
        color: dark ? '#fff' : C.ink,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 26 * u,
        letterSpacing: 2 * u,
        border: `${2 * u}px solid ${dark ? 'rgba(255,255,255,0.35)' : 'rgba(31,27,22,0.15)'}`,
      }}
    >
      AI
    </div>
  );
}

/** "promtis" mark for bonus-only renders (spec §7.7: free credits → small logo). */
export function Watermark() {
  const { width } = useVideoConfig();
  const u = width / 1080;
  return (
    <div
      style={{
        position: 'absolute',
        right: 44 * u,
        bottom: 44 * u,
        display: 'flex',
        alignItems: 'center',
        gap: 10 * u,
        padding: `${8 * u}px ${16 * u}px`,
        borderRadius: 14 * u,
        background: 'rgba(31,27,22,0.5)',
        color: 'rgba(255,255,255,0.92)',
        fontFamily: MONO,
        fontSize: 26 * u,
      }}
    >
      <span style={{ width: 14 * u, height: 14 * u, borderRadius: 99, background: C.sunflower, display: 'inline-block' }} />
      promtis
    </div>
  );
}

/** Thin progress line at the bottom (looks good on Reels). */
export function ProgressLine({ color = C.sunflower }: { color?: string }) {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', pointerEvents: 'none' }}>
      <div
        style={{
          height: 8 * (width / 1080),
          background: color,
          width: `${interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' })}%`,
        }}
      />
    </AbsoluteFill>
  );
}

export const baseText: CSSProperties = { fontFamily: FONT, margin: 0 };
