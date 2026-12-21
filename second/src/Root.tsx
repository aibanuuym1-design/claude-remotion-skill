import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_LEN } from "./Reel";
import { S1Kinetic, S2Note, S3Window } from "./Samples2";
import { SampleEditorial, SampleBehind, SAMPLE_LEN } from "./Samples";

export const Root: React.FC = () => (
  <>
    <Composition id="SampleEditorial" component={SampleEditorial} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SampleBehind" component={SampleBehind} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="S1Kinetic" component={S1Kinetic} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="S2Note" component={S2Note} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="S3Window" component={S3Window} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
  </>
);
