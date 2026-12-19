import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_LEN } from "./Reel";
import { StyleEditorial, StyleProtocol, StyleKinetic, SAMPLE_LEN } from "./Styles";

export const Root: React.FC = () => (
  <>
    <Composition id="StyleEditorial" component={StyleEditorial} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleProtocol" component={StyleProtocol} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleKinetic" component={StyleKinetic} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
  </>
);
