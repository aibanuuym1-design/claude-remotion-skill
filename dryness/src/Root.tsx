import React from "react";
import { Composition } from "remotion";
import { StyleA, StyleB, StyleC, SAMPLE_LEN } from "./Styles";
import { makeStyle, SAMPLE2_LEN } from "./Styles2";
import { Reel, REEL_LEN } from "./Reel";

const V2L = makeStyle("L", "line");
const V2O = makeStyle("O", "glass");
const V2Y = makeStyle("Y", "wine");

export const Root: React.FC = () => (
  <>
    <Composition id="StyleA" component={StyleA} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleB" component={StyleB} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleC" component={StyleC} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="V2Lora" component={V2L} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="V2Onest" component={V2O} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="V2Ysabeau" component={V2Y} durationInFrames={SAMPLE2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="ReelSlam" component={Reel} defaultProps={{ hook: "slam" as const }} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
    <Composition id="ReelReveal" component={Reel} defaultProps={{ hook: "reveal" as const }} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
  </>
);
