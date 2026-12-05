# studio3d — environnement 3D pour Shorts (style blocs R15)

Tout est généré en code (Remotion + Three.js) : personnages, décors, effets,
sous-titres et synchro audio. Une vidéo = un dossier dans `src/videos/`.

## Structure

```
src/engine/            ← réutilisable par toutes les vidéos
  Character.tsx        personnage R15 (15 parties articulées, visage, cheveux, accessoires)
  cast.ts              fiches des personnages (père, fils, bébé, infirmière, Kevin, braqueur, fille, prof)
  anim.ts              poses (idle, walk, run, raiseR, pointCam, smug, flex, sit, sneeze…) + easing
  faces.ts             expressions (neutral, smile, grin, smug, shock, angry, sad, sneeze, love, dizzy)
                       + logos de t-shirt
  props.tsx            accessoires (couverts, berceau, ventilo, table, voiture, sacs d'argent,
                       détecteur de métaux, banque, maison, satellite, Terre, TV…)
  sets.tsx             décors complets (hôpital, cuisine, salon, classe, école, cour, rue de la
                       banque, banlieue, espace) avec leur éclairage
  fx.tsx               explosion, étincelles, ondes magnétiques, flash, traits de vitesse, vignette
  Captions.tsx         sous-titres mot par mot
  Stage.tsx            lumières, reflets, ciel, caméra (avec tremblement)
src/videos/magnet/     ← une vidéo
  shots.tsx            les plans (chaque plan = décor + personnages + caméra)
  Magnet.tsx           timeline des plans, booms (tremblements), flashs, sous-titres, audio
  words.json           horodatage mot par mot de la voix
  mouth.json           ouverture de bouche image par image (lip-sync)
public/magnet/audio.mp3  voix + SFX mixés
```

## Faire une nouvelle vidéo

1. Mettre l'audio final (voix + SFX) dans `public/<nom>/audio.mp3`.
2. Générer `words.json` (horodatage des mots) et `mouth.json` (lip-sync) depuis la voix.
3. Copier `src/videos/magnet/` vers `src/videos/<nom>/`, réécrire les plans dans `shots.tsx`
   et la liste `SHOTS` / `BOOMS` / `FLASHES` dans le fichier principal.
4. Déclarer la composition dans `src/Root.tsx`.

## Commandes

```bash
npm i
npx remotion studio                       # prévisualiser
node scripts/stills.mjs Magnet out 36 108 # images de contrôle (frames)
npx remotion render Magnet out/magnet.mp4 --concurrency=4 --crf=18
```

Rendu sans carte graphique : le moteur OpenGL `swangle` est réglé dans `remotion.config.ts`.
