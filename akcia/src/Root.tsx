import React from 'react';
import {Composition} from 'remotion';
import {Hook1, Hook2, Hook3} from './Hooks';

const v = {width: 1080, height: 1920, fps: 30, durationInFrames: 135};
export const Root: React.FC = () => (
  <>
    <Composition id="Hook1" component={Hook1} {...v} />
    <Composition id="Hook2" component={Hook2} {...v} />
    <Composition id="Hook3" component={Hook3} {...v} />
  </>
);
