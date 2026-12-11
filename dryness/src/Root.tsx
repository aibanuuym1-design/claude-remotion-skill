import React from "react";
import { Composition } from "remotion";
import { StyleA, StyleB, StyleC, SAMPLE_LEN } from "./Styles";

export const Root: React.FC = () => (
  <>
    <Composition id="StyleA" component={StyleA} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleB" component={StyleB} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleC" component={StyleC} durationInFrames={SAMPLE_LEN} fps={30} width={1080} height={1920} />
  </>
);
