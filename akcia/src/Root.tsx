import React from 'react';
import {Composition} from 'remotion';
import {Hook1, Hook2, Hook3} from './Hooks';
import {OpeningA, OpeningB} from './Opening';
import {Reel} from './Reel';

const v = {width: 1080, height: 1920, fps: 30, durationInFrames: 135};
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} {...v} durationInFrames={654} defaultProps={{hook: 'A' as const, icons: 'line' as const, music: true}} />
    <Composition id="ReelObj" component={Reel} {...v} durationInFrames={654} defaultProps={{hook: 'A' as const, icons: 'obj' as const, music: true}} />
    <Composition id="ReelLine" component={Reel} {...v} durationInFrames={654} defaultProps={{hook: 'A' as const, icons: 'line' as const, music: true}} />
    <Composition id="OpeningA" component={OpeningA} {...v} durationInFrames={262} />
    <Composition id="OpeningB" component={OpeningB} {...v} durationInFrames={262} />
    <Composition id="Hook1" component={Hook1} {...v} />
    <Composition id="Hook2" component={Hook2} {...v} />
    <Composition id="Hook3" component={Hook3} {...v} />
  </>
);
