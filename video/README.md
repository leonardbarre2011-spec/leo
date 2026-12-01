# Le Puits — vidéo TikTok style « histoire en 3D à personnages en blocs »

Récit narré à la première personne, sous-titres mot à mot, rendu 3D (Three.js) image par image.

## Pipeline
1. `python3 gen_tts.py`: voix off (edge-tts, `fr-FR-HenriNeural`) + `build/timeline.json` avec le timing de chaque mot.
2. `python3 gen_music.py`: musique d'ambiance synthétisée (nappe, boîte à musique, impact final).
3. `node render.mjs`: rendu des images (Chromium headless + Three.js) vers `build/frames.mp4`.
   - `--stills 5,20,38` pour des images de test, `--from/--to` pour un extrait, `--low` pour une herbe allégée.
4. `./mix.sh`: voix + musique + vidéo, export en 1080x1920 dans `le-puits.mp4`.

Le texte est dans `story.json` (une ligne = un plan) et la mise en scène dans `src/scene.js` (objet `SHOTS`).
Pour changer l'histoire : modifier `story.json`, relancer `gen_tts.py`, puis ajuster les plans.
