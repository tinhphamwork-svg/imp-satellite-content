import React from 'react';
import { Composition, Still } from 'remotion';
import './fonts';
import { Reel } from './Reel';
import { Slide } from './Slide';

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel as any} fps={30} width={1080} height={1920} durationInFrames={300}
      defaultProps={{ page: 'finance', beats: [{ text: 'Hello' }], cta: 'Comment *MARGIN*', beatFrames: 75 }}
      calculateMetadata={({ props }: any) => ({ durationInFrames: props.beats.reduce((a: number, b: any) => a + (b.frames ?? props.beatFrames ?? 75), 0) + (props.ctaFrames ?? 90) })} />
    <Still id="Slide" component={Slide as any} width={1080} height={1350} defaultProps={{ page: 'finance', kind: 'cover', title: 'Hello' }} />
  </>
);
