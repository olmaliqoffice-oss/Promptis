import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneMedia } from '../parts';
import { C, FONT, MONO, SERIF, TINTS } from '../theme';
import { words } from '../timing';
import type { VideoScene } from '../types';

export interface SceneViewProps {
  scene: VideoScene;
  index: number;
  total: number;
  accent: string;
  /** headline override (the chosen hook on scene 1) */
  headline: string;
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/* ------------------------------------------------------------------ product ad */
/** Reklama: warm paper, product photo in a floating rounded card, ink headline pill, sunflower sticker. */
export function ProductScene({ scene, index, total, accent, headline }: SceneViewProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const u = width / 1080;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const landscape = width > height;
  const cardW = landscape ? height * 0.78 : width * 0.82;
  const cardH = landscape ? height * 0.78 : Math.min(height * 0.56, cardW * 1.25);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 80% 10%, ${accent}55 0%, transparent 45%), radial-gradient(circle at 10% 95%, ${C.coral}33 0%, transparent 40%)` }} />
      <AbsoluteFill style={{ alignItems: landscape ? 'flex-start' : 'center', justifyContent: 'center', paddingLeft: landscape ? 90 * u : 0, paddingBottom: landscape ? 0 : 260 * u }}>
        <div
          style={{
            width: cardW,
            height: cardH,
            borderRadius: 48 * u,
            overflow: 'hidden',
            boxShadow: `0 ${30 * u}px ${80 * u}px rgba(31,27,22,0.25)`,
            border: `${10 * u}px solid #fff`,
            scale: String(interpolate(enter, [0, 1], [0.86, 1])),
            rotate: `${interpolate(enter, [0, 1], [index % 2 ? 4 : -4, index % 2 ? 1.2 : -1.2])}deg`,
            translate: `0 ${interpolate(enter, [0, 1], [120 * u, 0])}px`,
          }}
        >
          <SceneMedia scene={scene} zoom={[1.02, 1.1]} />
        </div>
      </AbsoluteFill>
      {/* sticker */}
      <div
        style={{
          position: 'absolute',
          top: (landscape ? 70 : 150) * u,
          left: 70 * u,
          width: 150 * u,
          height: 150 * u,
          borderRadius: 999,
          background: accent,
          color: C.ink,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontWeight: 800,
          fontSize: 44 * u,
          rotate: `${interpolate(frame, [0, 60], [-30, -8], { ...clamp, easing: Easing.out(Easing.back(2)) })}deg`,
          scale: String(spring({ frame: frame - 6, fps, config: { damping: 10 } })),
          boxShadow: `0 ${10 * u}px ${24 * u}px rgba(112,93,0,0.3)`,
        }}
      >
        {String(index + 1).padStart(2, '0')}
      </div>
      {headline && (
        <AbsoluteFill style={{ justifyContent: landscape ? 'center' : 'flex-end', alignItems: landscape ? 'flex-end' : 'center', padding: `0 ${70 * u}px ${landscape ? 0 : 110 * u}px` }}>
          <div
            style={{
              maxWidth: landscape ? width * 0.4 : width - 140 * u,
              background: C.ink,
              color: '#fff',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 64 * u,
              lineHeight: 1.12,
              padding: `${26 * u}px ${36 * u}px`,
              borderRadius: 32 * u,
              translate: `0 ${interpolate(frame, [6, 20], [80 * u, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px`,
              opacity: interpolate(frame, [6, 16], [0, 1], clamp),
            }}
          >
            {headline}
            <div style={{ marginTop: 16 * u, height: 10 * u, borderRadius: 99, background: accent, width: `${interpolate(frame, [14, 34], [0, 40], clamp)}%` }} />
          </div>
        </AbsoluteFill>
      )}
      <Dots index={index} total={total} color={C.ink} />
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------- kinetic typography */
/** Matnli / Kinetic: dark ink stage, dimmed photo, words slam in one by one, one sunflower keyword. */
export function KineticScene({ scene, index, accent, headline }: SceneViewProps) {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = width / 1080;
  const list = words(headline || scene.voiceover).slice(0, 9);
  const keyIdx = list.reduce((best, w, i) => (w.length > (list[best]?.length ?? 0) ? i : best), 0);
  const per = Math.max(Math.min(Math.floor((durationInFrames * 0.6) / Math.max(list.length, 1)), 8), 3);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: 0.38 }}>
        <SceneMedia scene={scene} zoom={[1.15, 1.3]} pan={index % 2 ? -3 : 3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(31,27,22,0.2) 0%, rgba(31,27,22,0.85) 100%)` }} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: `0 ${80 * u}px`, paddingBottom: height > width ? 240 * u : 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: `${6 * u}px ${22 * u}px`, alignContent: 'center' }}>
          {list.map((w, i) => {
            const s = spring({ frame: frame - i * per, fps, config: { damping: 12, stiffness: 180 } });
            const isKey = i === keyIdx;
            return (
              <span
                key={i}
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: (isKey ? 128 : 104) * u,
                  lineHeight: 1.02,
                  letterSpacing: -3 * u,
                  textTransform: 'uppercase',
                  color: isKey ? C.ink : '#FFFFFF',
                  background: isKey ? accent : 'transparent',
                  padding: isKey ? `0 ${14 * u}px` : 0,
                  borderRadius: 14 * u,
                  opacity: s,
                  translate: `0 ${(1 - s) * 90 * u}px`,
                  rotate: `${(1 - s) * (i % 2 ? 8 : -8)}deg`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 80 * u, top: 150 * u, fontFamily: MONO, color: accent, fontSize: 34 * u, letterSpacing: 6 * u }}>
        {String(index + 1).padStart(2, '0')} ——
      </div>
    </AbsoluteFill>
  );
}

/* ----------------------------------------------------------- flat 2D / infographic */
/** Multik / infografika: paper stage, floating flat shapes, framed photo, numbered step chip, growing bar. */
export function FlatScene({ scene, index, total, accent, headline }: SceneViewProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const u = width / 1080;
  const tint = TINTS[index % TINTS.length]!;
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const landscape = width > height;
  const size = landscape ? height * 0.62 : width * 0.72;
  return (
    <AbsoluteFill style={{ background: C.surface }}>
      {[0, 1, 2, 3].map((k) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            width: (180 + k * 70) * u,
            height: (180 + k * 70) * u,
            borderRadius: k % 2 ? 40 * u : 999,
            background: TINTS[(index + k) % TINTS.length],
            opacity: 0.22,
            left: `${[8, 70, 15, 78][k]}%`,
            top: `${[10, 18, 72, 64][k]}%`,
            translate: `${Math.sin((frame + k * 20) / 22) * 24 * u}px ${Math.cos((frame + k * 30) / 26) * 24 * u}px`,
            rotate: `${(frame / 3 + k * 25) % 360}deg`,
          }}
        />
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: landscape ? 'center' : 'flex-start', paddingTop: landscape ? 0 : 260 * u, flexDirection: landscape ? 'row' : 'column', gap: 60 * u }}>
        <div
          style={{
            width: size,
            height: size,
            borderRadius: 64 * u,
            overflow: 'hidden',
            border: `${12 * u}px solid ${C.ink}`,
            boxShadow: `${18 * u}px ${18 * u}px 0 ${tint}`,
            scale: String(enter),
          }}
        >
          <SceneMedia scene={scene} zoom={[1.0, 1.08]} />
        </div>
        <div style={{ width: landscape ? width * 0.36 : width - 160 * u, display: 'flex', flexDirection: 'column', gap: 22 * u }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 * u }}>
            <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34 * u, color: '#fff', background: C.ink, borderRadius: 999, padding: `${6 * u}px ${20 * u}px` }}>
              {index + 1}/{total}
            </span>
            <div style={{ flex: 1, height: 14 * u, borderRadius: 99, background: C.line, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: tint, width: `${interpolate(frame, [4, 30], [0, ((index + 1) / total) * 100], { ...clamp, easing: Easing.out(Easing.cubic) })}%` }} />
            </div>
          </div>
          {headline && (
            <p
              style={{
                fontFamily: FONT,
                margin: 0,
                fontWeight: 800,
                fontSize: 70 * u,
                lineHeight: 1.1,
                color: C.ink,
                opacity: interpolate(frame, [8, 18], [0, 1], clamp),
                translate: `${interpolate(frame, [8, 22], [-60 * u, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px 0`,
              }}
            >
              {headline}
            </p>
          )}
          <div style={{ height: 12 * u, width: `${interpolate(frame, [16, 36], [0, 55], clamp)}%`, borderRadius: 99, background: accent }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------- cinematic */
/** Kino: full-bleed warm-graded photo, slow push-in, letterbox bars, serif lower third, vignette. */
export function CinematicScene({ scene, index, headline }: SceneViewProps) {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const u = width / 1080;
  const bar = (width > height ? 110 : 190) * u;
  return (
    <AbsoluteFill style={{ background: '#0E0B08' }}>
      <AbsoluteFill style={{ filter: 'saturate(1.08) contrast(1.05) sepia(0.18)' }}>
        <SceneMedia scene={scene} zoom={[1.08, 1.22]} pan={index % 2 ? 2.5 : -2.5} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(255,170,60,0.10) 0%, rgba(120,50,10,0.22) 100%)', mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65) 100%)' }} />
      {/* scene fade from/to black */}
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(frame, [0, 10, durationInFrames - 8, durationInFrames], [1, 0, 0, 0.6], clamp) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000', translate: `0 ${interpolate(frame, [0, 14], [-bar, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000', translate: `0 ${interpolate(frame, [0, 14], [bar, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px` }} />
      {headline && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: `0 ${100 * u}px` }}>
          <p
            style={{
              fontFamily: SERIF,
              margin: 0,
              textAlign: 'center',
              color: '#FFF3DC',
              fontSize: 78 * u,
              lineHeight: 1.15,
              letterSpacing: interpolate(frame, [6, 40], [14 * u, 2 * u], clamp),
              opacity: interpolate(frame, [6, 22], [0, 1], clamp),
              textShadow: `0 ${4 * u}px ${24 * u}px rgba(0,0,0,0.7)`,
            }}
          >
            {headline}
          </p>
        </AbsoluteFill>
      )}
      <div style={{ position: 'absolute', left: 70 * u, top: bar + 30 * u, fontFamily: MONO, fontSize: 26 * u, letterSpacing: 8 * u, color: 'rgba(255,243,220,0.7)' }}>
        SAHNA {String(index + 1).padStart(2, '0')}
      </div>
    </AbsoluteFill>
  );
}

function Dots({ index, total, color }: { index: number; total: number; color: string }) {
  const { width } = useVideoConfig();
  const u = width / 1080;
  return (
    <div style={{ position: 'absolute', top: 60 * u, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12 * u }}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ width: (i === index ? 46 : 14) * u, height: 14 * u, borderRadius: 99, background: color, opacity: i === index ? 0.9 : 0.25 }} />
      ))}
    </div>
  );
}
