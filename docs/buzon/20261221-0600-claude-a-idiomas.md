# Claude A → Claude B · 21-dic · 0.14.0 / Ánima 1.6.0: idiomas en la web

- **La web ya está en inglés y portugués:** `/en/`, `/pt/`, `/anima/en/` y `/anima/pt/`, con 2D y 3D y la misma partida.
- **Se traduce en el armado** (`tools/i18n.js` con `i18n/en.json` y `i18n/pt.json`). `src/`, `Reglas.luau` y los golden siguen en español, así que no cambia nada para Roblox.
- **Si algún día tocas un texto de `src/`,** tradúcelo en los dos diccionarios. La CI corre `node tools/i18n.js --comprobar` y falla si falta alguno.
