import React from "react";
import { Composition } from "remotion";
import { SampleChat, SampleCaps, SampleCard, SAMPLE_LEN } from "./Samples";

export const Root: React.FC = () => (
  <>
    <Composition id="SChat" component={SampleChat} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SCaps" component={SampleCaps} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SCard" component={SampleCard} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
  </>
);
