import { Composition, type CalculateMetadataFunction } from 'remotion';
import { PromtisTemplate } from './PromtisTemplate';
import { FORMAT_DIMENSIONS, FPS, totalFrames } from './timing';
import type { StudioVideoProps } from './types';
import { demoProps } from './demo';

export { COMPOSITION_ID_CONST as COMPOSITION_ID } from './ids';
import { COMPOSITION_ID_CONST } from './ids';

const calculateMetadata: CalculateMetadataFunction<StudioVideoProps> = ({ props }) => {
  const dims = FORMAT_DIMENSIONS[props.format] ?? FORMAT_DIMENSIONS['9:16'];
  return { durationInFrames: totalFrames(props, FPS), fps: FPS, width: dims.width, height: dims.height };
};

export function Root() {
  return (
    <>
      <Composition
        id={COMPOSITION_ID_CONST}
        component={PromtisTemplate}
        durationInFrames={totalFrames(demoProps('product'))}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={demoProps('product')}
        calculateMetadata={calculateMetadata}
      />
      {(['kinetic', 'flat', 'cinematic'] as const).map((s) => (
        <Composition
          key={s}
          id={`Demo-${s}`}
          component={PromtisTemplate}
          durationInFrames={totalFrames(demoProps(s))}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={demoProps(s)}
          calculateMetadata={calculateMetadata}
        />
      ))}
    </>
  );
}
