# three.js (gekürzter Build)

`three.min.js` enthält nur die Teile von three.js r187, die `js/welt3d.js` benutzt
(576 KB, gezippt ca. 150 KB). Lizenz: MIT, siehe `LICENSE-three.txt`.
Wird als normales `<script>` geladen (globales `THREE`), damit kein Build-Schritt nötig ist.

Neu erzeugen, wenn `welt3d.js` weitere three.js-Klassen braucht:

```sh
npm i three@0.187.0 esbuild
names=$(grep -o 'T\.[A-Z][A-Za-z0-9]*' ../js/welt3d.js | sort -u | sed 's/T\.//' | paste -sd, -)
echo "export { $names } from 'three';" > entry.js
npx esbuild entry.js --bundle --minify --format=iife --global-name=THREE --outfile=three.min.js
```
