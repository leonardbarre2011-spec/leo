import React from "react";
import { Composition, Folder } from "remotion";
import { loadFonts } from "./engine/fonts";
import { Lineup } from "./engine/Lineup";
import { LineupR6 } from "./engine/LineupR6";
import { Magnet, MAGNET_DURATION_S } from "./videos/magnet/Magnet";
import { Sleep, SLEEP_DURATION_S } from "./videos/sleep/Sleep";

loadFonts();

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Engine">
        <Composition id="Lineup" component={Lineup} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupR6" component={LineupR6} width={1080} height={1920} fps={FPS} durationInFrames={90} />
      </Folder>
      <Folder name="Videos">
        <Composition id="Magnet" component={Magnet} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(MAGNET_DURATION_S * FPS)} />
        <Composition id="Sleep" component={Sleep} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SLEEP_DURATION_S * FPS)} />
      </Folder>
    </>
  );
};
