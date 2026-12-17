import React from "react";
import { Composition, Folder } from "remotion";
import { loadFonts } from "./engine/fonts";
import { Lineup } from "./engine/Lineup";
import { LineupR6 } from "./engine/LineupR6";
import { LineupHD } from "./engine/LineupHD";
import { Magnet, MAGNET_DURATION_S } from "./videos/magnet/Magnet";
import { Sleep, SLEEP_DURATION_S } from "./videos/sleep/Sleep";
import { Strong, STRONG_DURATION_S } from "./videos/strong/Strong";
import { Draw, DRAW_DURATION_S } from "./videos/draw/Draw";
import { Clone, CLONE_DURATION_S } from "./videos/clone/Clone";
import { Lies, LIES_DURATION_S } from "./videos/lies/Lies";
import { Freeze, FREEZE_DURATION_S } from "./videos/freeze/Freeze";
import { Snitch, SNITCH_DURATION_S } from "./videos/snitch/Snitch";
import { Hiccup, HICCUP_DURATION_S } from "./videos/hiccup/Hiccup";
import { LookTest } from "./videos/shadow/LookTest";
import { Shadow, SHADOW_DURATION_S } from "./videos/shadow/Shadow";
import { Price, PRICE_DURATION_S } from "./videos/price/Price";
import { Mood, MOOD_DURATION_S } from "./videos/mood/Mood";
import { Voice, VOICE_DURATION_S } from "./videos/voice/Voice";
import { Battery, BATTERY_DURATION_S } from "./videos/battery/Battery";
import { Heart, HEART_DURATION_S } from "./videos/heart/Heart";
import { Crown, CROWN_DURATION_S } from "./videos/crown/Crown";
import { SpiritAnimals, SPIRIT_DURATION_S } from "./videos/spirit/Spirit";
import { Truth, TRUTH_DURATION_S } from "./videos/truth/Truth";
import { Thoughts, THOUGHTS_DURATION_S } from "./videos/thoughts/Thoughts";
import { Thoughts2, THOUGHTS2_DURATION_S } from "./videos/thoughts2/Thoughts2";
import { Balloon, BALLOON_DURATION_S } from "./videos/balloon/Balloon";
import { Candy, CANDY_DURATION_S } from "./videos/candy/Candy";
import { Moon, MOON_DURATION_S } from "./videos/moon/Moon";
import { Star, STAR_DURATION_S } from "./videos/star/Star";
import { Toys, TOYS_DURATION_S } from "./videos/toys/Toys";
import { Door, DOOR_DURATION_S } from "./videos/door/Door";
import { TeddyVideo, TEDDY_DURATION_S } from "./videos/teddy/Teddy";
import { CloudVideo, CLOUD_DURATION_S } from "./videos/cloud/Cloud";
import { FireflyVideo, FIREFLY_DURATION_S } from "./videos/firefly/Firefly";
import { BoatsVideo, BOATS_DURATION_S } from "./videos/boats/Boats";
import { GlobeVideo, GLOBE_DURATION_S } from "./videos/globe/Globe";
import { TruckVideo, TRUCK_DURATION_S } from "./videos/truck/Truck";
import { ToiletVideo, TOILET_DURATION_S } from "./videos/toilet/Toilet";
import { SoulVideo, SOUL_DURATION_S } from "./videos/soul/Soul";
import { SorryVideo, SORRY_DURATION_S } from "./videos/sorry/Sorry";
import { StringVideo, STRING_DURATION_S } from "./videos/string/StringVid";
import { BackpackVideo, BACKPACK_DURATION_S } from "./videos/backpack/BackpackVid";
import { UmbrellaVideo, UMBRELLA_DURATION_S } from "./videos/umbrella/Umbrella";
import { TallVideo, TALL_DURATION_S } from "./videos/tall/Tall";
import { LightsVideo, LIGHTS_DURATION_S } from "./videos/lights/Lights";
import { Shoulder, SHOULDER_DURATION_S } from "./videos/shoulder/Shoulder";

loadFonts();

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Engine">
        <Composition id="Lineup" component={Lineup} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupR6" component={LineupR6} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupHD" component={LineupHD} width={1080} height={1920} fps={FPS} durationInFrames={90} defaultProps={{ close: 0 }} />
        <Composition id="LineupHD2" component={() => <LineupHD close={2} />} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupHD1" component={() => <LineupHD close={1} />} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupHD3" component={() => <LineupHD close={3} />} width={1080} height={1920} fps={FPS} durationInFrames={90} />
        <Composition id="LineupHD4" component={() => <LineupHD close={4} />} width={1080} height={1920} fps={FPS} durationInFrames={90} />
      </Folder>
      <Folder name="Videos">
        <Composition id="Magnet" component={Magnet} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(MAGNET_DURATION_S * FPS)} />
        <Composition id="Sleep" component={Sleep} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SLEEP_DURATION_S * FPS)} />
        <Composition id="Strong" component={Strong} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(STRONG_DURATION_S * FPS)} />
        <Composition id="Draw" component={Draw} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(DRAW_DURATION_S * FPS)} />
        <Composition id="Clone" component={Clone} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(CLONE_DURATION_S * FPS)} />
        <Composition id="Lies" component={Lies} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(LIES_DURATION_S * FPS)} />
        <Composition id="Freeze" component={Freeze} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(FREEZE_DURATION_S * FPS)} />
        <Composition id="Snitch" component={Snitch} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SNITCH_DURATION_S * FPS)} />
        <Composition id="Hiccup" component={Hiccup} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(HICCUP_DURATION_S * FPS)} />
        <Composition id="LookTest" component={LookTest} width={1080} height={1920} fps={FPS} durationInFrames={5} />
        <Composition id="Shadow" component={Shadow} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SHADOW_DURATION_S * FPS)} />
        <Composition id="Price" component={Price} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(PRICE_DURATION_S * FPS)} />
        <Composition id="Mood" component={Mood} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(MOOD_DURATION_S * FPS)} />
        <Composition id="Voice" component={Voice} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(VOICE_DURATION_S * FPS)} />
        <Composition id="Battery" component={Battery} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(BATTERY_DURATION_S * FPS)} />
        <Composition id="Heart" component={Heart} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(HEART_DURATION_S * FPS)} />
        <Composition id="Crown" component={Crown} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(CROWN_DURATION_S * FPS)} />
        <Composition id="Spirit" component={SpiritAnimals} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SPIRIT_DURATION_S * FPS)} />
        <Composition id="Truth" component={Truth} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TRUTH_DURATION_S * FPS)} />
        <Composition id="Thoughts" component={Thoughts} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(THOUGHTS_DURATION_S * FPS)} />
        <Composition id="Thoughts2" component={Thoughts2} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(THOUGHTS2_DURATION_S * FPS)} />
        <Composition id="Balloon" component={Balloon} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(BALLOON_DURATION_S * FPS)} />
        <Composition id="Candy" component={Candy} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(CANDY_DURATION_S * FPS)} />
        <Composition id="Moon" component={Moon} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(MOON_DURATION_S * FPS)} />
        <Composition id="Star" component={Star} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(STAR_DURATION_S * FPS)} />
        <Composition id="Toys" component={Toys} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TOYS_DURATION_S * FPS)} />
        <Composition id="Door" component={Door} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(DOOR_DURATION_S * FPS)} />
        <Composition id="Teddy" component={TeddyVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TEDDY_DURATION_S * FPS)} />
        <Composition id="Cloud" component={CloudVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(CLOUD_DURATION_S * FPS)} />
        <Composition id="Firefly" component={FireflyVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(FIREFLY_DURATION_S * FPS)} />
        <Composition id="Boats" component={BoatsVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(BOATS_DURATION_S * FPS)} />
        <Composition id="Globe" component={GlobeVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(GLOBE_DURATION_S * FPS)} />
        <Composition id="Truck" component={TruckVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TRUCK_DURATION_S * FPS)} />
        <Composition id="Toilet" component={ToiletVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TOILET_DURATION_S * FPS)} />
        <Composition id="Soul" component={SoulVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SOUL_DURATION_S * FPS)} />
        <Composition id="Sorry" component={SorryVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SORRY_DURATION_S * FPS)} />
        <Composition id="StringVid" component={StringVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(STRING_DURATION_S * FPS)} />
        <Composition id="Backpack" component={BackpackVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(BACKPACK_DURATION_S * FPS)} />
        <Composition id="Umbrella" component={UmbrellaVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(UMBRELLA_DURATION_S * FPS)} />
        <Composition id="Tall" component={TallVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TALL_DURATION_S * FPS)} />
        <Composition id="Lights" component={LightsVideo} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(LIGHTS_DURATION_S * FPS)} />
        <Composition id="Shoulder" component={Shoulder} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(SHOULDER_DURATION_S * FPS)} />
      </Folder>
    </>
  );
};
