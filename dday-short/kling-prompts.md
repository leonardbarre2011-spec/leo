# D-Day Short — Kling AI prompts

## Recommended Kling workflow (best realism)
1. **Kling → AI Images**: generate each scene's *start frame* with the **IMAGE prompt**, ratio **9:16**, pick the best of 4.
2. **Kling → AI Videos → Image to Video**: upload that frame, paste the **MOTION prompt**, paste the **NEGATIVE prompt**.
3. Settings: latest model, **Professional mode** (High Quality), **5 s**, creativity/relevance slider ~0.5, ratio 9:16.
4. Generate 2–3 takes per scene, keep the best. Download without watermark (paid plan).
5. Voiceover: ElevenLabs (deep documentary male voice), script in `script.md`. Edit in CapCut: cuts on each sentence, bold white captions, low tense music, subtle zoom on stills if a clip is short.

> Image-to-video gives far more detail and consistency than text-to-video. If you skip step 1, paste IMAGE + MOTION together as a text-to-video prompt.

## NEGATIVE prompt (use for every scene)
```
cartoon, anime, 3d game graphics, low poly, plastic skin, blurry, low resolution, deformed hands, extra fingers, distorted faces, morphing, warping, text, watermark, logo, subtitles, modern objects, modern uniforms, gore, blood, oversaturated colors
```

## Style tail (already included below)
`hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944`

---

### Scene 1 — Hook: the armada (VO line 1)
**IMAGE:**
```
Aerial view at dawn over a stormy grey English Channel, June 1944, thousands of WWII landing craft, destroyers and battleships stretching to the horizon, barrage balloons floating on steel cables, low dark storm clouds with a thin golden break of light, wet weathered hull steel with rust streaks, foam and spray, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Slow forward drone push over the fleet, waves rolling, ships moving steadily, a battleship fires its main guns with a burst of smoke, clouds drift, cinematic and epic
```

### Scene 2 — The weather gamble (VO line 2)
**IMAGE:**
```
1944 Allied command room at night, an American general in olive drab wool uniform leaning over a large table covered with hand-drawn weather charts and a map of Normandy, green brass desk lamp, rain streaming down tall windows, cigarette smoke curling in the lamp light, detailed wood grain, paper texture, wrinkled fabric, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Slow dolly-in toward the general's tense face, he taps the map with one finger, rain runs down the window, smoke drifts, lamp light flickers slightly with a lightning flash outside
```

### Scene 3 — The inflatable army (VO line 3)
**IMAGE:**
```
Misty English field at dawn in 1944, four soldiers in British wool battledress effortlessly lifting a full-size inflatable rubber Sherman tank, visible rubber seams and air valves, rows of fake inflatable tanks and dummy trucks behind them under camouflage nets, dew on grass, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Slow orbit camera around the soldiers as they lift the light rubber tank above their shoulders, the tank wobbles slightly, mist drifts across the field, surprising and playful but realistic
```

### Scene 4 — Rommel was away (VO line 4)
**IMAGE:**
```
Quiet German country house interior, morning June 1944, a birthday table with a cake and a wrapped gift box of shoes, a German field marshal's peaked cap and baton resting on a wooden chair, black rotary telephone on a side table, warm sunlight through lace curtains, dust in the air, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Slow push-in toward the telephone, which suddenly starts vibrating and ringing, dust particles float in the sunbeams, curtains move gently, ominous calm
```

### Scene 5 — Paratroopers in the dark (VO line 5)
**IMAGE:**
```
Night in a Normandy orchard, June 6 1944, close-up of a US 101st Airborne paratrooper in full M42 jump uniform, face blackened with camouflage paint, M1 helmet with netting, white silk parachute tangled in an apple tree behind him, holding a small brass cricket clicker in his gloved hand, moonlight and distant red tracer fire, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Close-up of his hand pressing the cricket clicker twice, he looks around nervously, then rack focus to the sky as tracer fire and parachutes drift down, leaves sway in the wind
```

### Scene 6 — Ships on the horizon (VO line 6)
**IMAGE:**
```
View from inside a German concrete bunker on a Normandy cliff at dawn, a German soldier in a Stahlhelm helmet and field-grey uniform behind a machine gun slit, holding binoculars, the horizon outside completely filled with thousands of Allied ships in the fog, rough concrete with moss and cracks, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
The soldier slowly lowers his binoculars in shock, camera slowly pushes past his shoulder toward the endless fleet emerging from the fog, tense silence
```

### Scene 7 — Omaha Beach (VO line 7)
**IMAGE:**
```
Inside a crowded Higgins landing craft approaching Omaha Beach, June 6 1944, soaked US infantry in M1 helmets and assault vests seen from behind, seawater spray, the front ramp about to drop, steel Czech hedgehog obstacles and cliffs with German bunkers ahead, smoke and grey sky, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Handheld shaky camera, the ramp drops forward splashing into the surf, soldiers rush out into waist-deep water, sand and water explode from impacts on the beach, smoke drifts, intense war documentary realism, no gore
```

### Scene 8 — Nightfall, Europe's liberation begins (VO line 8) — use 10 s
**IMAGE:**
```
Sunset over a Normandy beach after the battle, June 6 1944, landing craft unloading Sherman tanks and trucks, barrage balloons silhouetted against an orange sky, columns of soldiers walking inland toward a French village with a stone church steeple, wet sand reflections, hyper-realistic cinematic CGI, Unreal Engine 5 render, ultra-detailed PBR textures, 8K, volumetric light, film grain, historically accurate 1944
```
**MOTION:**
```
Slow crane shot rising up and back, revealing the whole beach and the endless fleet behind, soldiers keep marching inland, golden light, emotional and triumphant
```

---

## Tips for Kling
- Keep **one main action per clip**; Kling degrades when asked for several.
- If faces morph, regenerate or crop tighter; scenes 3 and 7 are the hardest.
- For extra length on a good clip, use **Extend** (+5 s) instead of a new generation.
- Use the same style tail for all images so the whole short looks consistent.
