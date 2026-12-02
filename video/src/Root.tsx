import { Composition } from "remotion";
import { GreyKid } from "./GreyKid";
import { DURATION_S, FPS } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition id="GreyKid" component={GreyKid} durationInFrames={DURATION_S * FPS} fps={FPS} width={1080} height={1920} />
  );
};
