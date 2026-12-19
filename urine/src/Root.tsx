import React from "react";
import { Composition } from "remotion";
import { B1Marker, B2Ribbons, B3Glass } from "./Samples2";
import { B2Pics, SAMPLE3_LEN } from "./Samples3";
import { makeB2Pics2, SAMPLE4_LEN } from "./Samples4";
const PicShoulder = makeB2Pics2("shoulder");
const PicSide = makeB2Pics2("side");
import { makeReel, REEL_LEN } from "./Reel";
const ReelShoulder = makeReel("shoulder");
const ReelSide = makeReel("side");
import { SampleChat, SampleCaps, SampleCard, SAMPLE_LEN } from "./Samples";

export const Root: React.FC = () => (
  <>
    <Composition id="SChat" component={SampleChat} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SCaps" component={SampleCaps} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SCard" component={SampleCard} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="B1Marker" component={B1Marker} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="B2Ribbons" component={B2Ribbons} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="B3Glass" component={B3Glass} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="B2Pics" component={B2Pics} durationInFrames={SAMPLE3_LEN} fps={30} width={1080} height={1920} />
    <Composition id="PicShoulder" component={PicShoulder} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="PicSide" component={PicSide} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="ReelShoulder" component={ReelShoulder} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
    <Composition id="ReelSide" component={ReelSide} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
  </>
);
