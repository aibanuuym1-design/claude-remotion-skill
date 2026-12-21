import React from "react";
import { Composition } from "remotion";
import { SampleA, SampleB, SAMPLE_LEN } from "./Samples";
import { LookRose, LookGold, LookSky, LookRedM, LookRedR, SAMPLE2_LEN } from "./Samples2";

export const Root: React.FC = () => (
  <>
    <Composition id="SampleA" component={SampleA} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SampleB" component={SampleB} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="LookRose" component={LookRose} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="LookGold" component={LookGold} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="LookSky" component={LookSky} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="LookRedM" component={LookRedM} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="LookRedR" component={LookRedR} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
  </>
);
