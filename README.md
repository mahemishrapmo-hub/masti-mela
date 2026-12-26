# Masti Mela source

Everything needed to change the game and build a new APK.

- `web/content.js` holds the word pairs, bluff questions and auction items. Add more here.
- `web/info.js` holds the one-line explanation of every word, in English and Hinglish.
- `web/themes.js` holds the show themes and the extra charades lists.
- `web/strings.js` holds every line on screen in English and Hinglish.
- High Low, the 0 to 100 guessing game, is `hilo` in the code. Its timings are in `HILO` in `web/engine.js`.
- `web/kaun.js` holds the questions and awards for Sabse Zyada Kaun (`kaun` in the code). Its timings are in `KAUN` in `web/engine.js`.
- `web/engine.js` holds the rules, timers and scoring. It runs only on the host phone.
- `web/ui.js`, `style.css`, `scene.js`, `avatar.js` and `art.js` are the screens, backgrounds, characters and item art.
- `audio/make.py` generates all the music and sound effects.
- `java/` is the small Android shell that finds nearby games and connects the phones.
- `build.sh` builds and signs `dist/MastiMela.apk` on Ubuntu.

**Keep `key.jks` safe and private.** Android only accepts an update signed with the same key. Neither the key nor its password is in this repo. To build, copy `key.jks` into this folder and put the password in a file called `key.pass` (or set `MELA_KEY_PASS`). Git ignores both.

When you change `web/engine.js` or `web/content.js`, raise `PROTO` in `engine.js` so old and new versions do not mix, and raise `versionCode` in `java/AndroidManifest.xml`.

Fonts are Baloo 2, Yatra One and Modak, all under the SIL Open Font Licence (see `web/fonts/OFL-LICENCES.txt`).

## 3D view (from 1.2)
- `src3d/` holds the 3D source. `config.js` has the tunable numbers, `kit.js` the building blocks, `sets.js` the five places, `people.js` the characters and `main.js` the camera, quality and loop.
- It is bundled into `web/mela3d.js` with three.js 0.188.0. After changing `src3d/`, run `npm install` once, then `npm run bundle`, then `./build.sh`.
- The painted 2D scenes stay as the fallback and as the 2D look in Settings.
- `web/lab.js` is the test tool. Tap the version number in Settings five times quickly.
