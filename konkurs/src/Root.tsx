import React from "react";
import { Composition } from "remotion";
import { Sample } from "./Samples";
import { Reel, REEL_FRAMES } from "./Reel";
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SampleA" component={Sample} defaultProps={{ look: "A" as const }} durationInFrames={375} fps={30} width={1080} height={1920} />
    <Composition id="SampleB" component={Sample} defaultProps={{ look: "B" as const }} durationInFrames={375} fps={30} width={1080} height={1920} />
  </>
);
