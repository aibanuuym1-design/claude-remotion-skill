import React from "react";
import { Composition } from "remotion";
import { SampleA, SampleB, SAMPLE_LEN } from "./Samples";

export const Root: React.FC = () => (
  <>
    <Composition id="SampleA" component={SampleA} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SampleB" component={SampleB} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
  </>
);
