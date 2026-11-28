import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Series, useVideoConfig } from 'remotion';
import { AiBadge, ProgressLine, Watermark } from './parts';
import { CinematicScene, FlatScene, KineticScene, ProductScene, type SceneViewProps } from './styles/scenes';
import { Subtitles } from './Subtitles';
import { C } from './theme';
import { sceneFrames } from './timing';
import type { StudioVideoProps, TemplateStyle } from './types';

const SCENES: Record<TemplateStyle, (p: SceneViewProps) => React.ReactElement> = {
  product: ProductScene,
  kinetic: KineticScene,
  flat: FlatScene,
  cinematic: CinematicScene,
};

/** Subtitles on the light "flat"/"product" stages read better as a box/karaoke pill. */
const DARK_STAGE: Record<TemplateStyle, boolean> = { product: false, kinetic: true, flat: false, cinematic: true };

export function PromtisTemplate(props: StudioVideoProps) {
  const { fps, durationInFrames } = useVideoConfig();
  const accent = props.accent ?? C.sunflower;
  const Scene = SCENES[props.style] ?? ProductScene;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Series>
        {props.scenes.map((scene, i) => (
          <Series.Sequence key={scene.id} durationInFrames={sceneFrames(scene.durationS, fps)} name={`Sahna ${i + 1}`}>
            <Scene scene={scene} index={i} total={props.scenes.length} accent={accent} headline={i === 0 && props.hook ? props.hook : scene.onScreenText} />
            {props.subtitles.enabled && (
              <Subtitles voiceover={scene.voiceover} durationS={scene.durationS} style={props.subtitles.style} position={props.subtitles.position} accent={accent} />
            )}
            {scene.audioSrc ? <Audio src={scene.audioSrc} /> : null}
          </Series.Sequence>
        ))}
      </Series>
      {props.music.src && props.music.volume > 0 ? (
        <Audio
          src={props.music.src}
          loop
          // music bed sits under the voice; fade in/out over 1 s
          volume={(f) =>
            (props.music.volume / 100) *
            0.3 *
            interpolate(f, [0, fps, durationInFrames - fps, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }
        />
      ) : null}
      <ProgressLine color={accent} />
      {props.aiBadge && <AiBadge dark={DARK_STAGE[props.style]} />}
      {props.watermark && <Watermark />}
    </AbsoluteFill>
  );
}
