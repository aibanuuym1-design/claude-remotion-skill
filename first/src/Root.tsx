import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_LEN } from "./Reel";
import { StyleEditorial, StyleBand, StyleFrame, BandDeep, BandSky, SAMPLE4_LEN } from "./Samples4";
import { SubGlass, SubMarker, SubKaraoke, SAMPLE3_LEN } from "./Samples3";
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
    <Composition id="SubGlass" component={SubGlass} durationInFrames={SAMPLE3_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SubMarker" component={SubMarker} durationInFrames={SAMPLE3_LEN} fps={30} width={1080} height={1920} />
    <Composition id="SubKaraoke" component={SubKaraoke} durationInFrames={SAMPLE3_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleEditorial" component={StyleEditorial} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleBand" component={StyleBand} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="StyleFrame" component={StyleFrame} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="BandDeep" component={BandDeep} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="BandSky" component={BandSky} durationInFrames={SAMPLE4_LEN} fps={30} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={REEL_LEN} fps={30} width={1080} height={1920} />
  </>
);
