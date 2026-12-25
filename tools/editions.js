// Ediciones del juego. Mismo núcleo de reglas (src/core.js) y mismo formato de partida;
// cambian la identidad (nombre, colores, íconos, appId, firma del APK) y algunas capas de juego.
'use strict';
const BASE = 'https://juanfeliperico369-stack.github.io/RobloxPower/';
module.exports = {
  original: {
    id: 'original', ver: null /* = VERSION del núcleo */, out: 'dist', site: BASE, icons: 'pwa',
    name: 'Brazaletes del Poder', short: 'Brazaletes', label: 'Brazaletes del Poder', tag: 'v', appId: 'com.juanfeliperico.brazaletes',
    theme: '#0b0b0f', bgAndroid: '#0B0B0F', cache: 'bdp-original-v', legacy: 'brazaletes-del-poder-', exclude: ['anima/', 'oficial/'], accent: '#e0262f',
    saveSuffix: '', apk: 'brazaletes-del-poder',
    desc: 'Brazaletes del Poder: RPG de acción estilo cómic y anime. Entrena, forja tu negocio, sobrevive a la Noche y gana el Torneo Mundial. Funciona sin internet.',
    og: '¿Cuánto vale tu poder? Entrena, forja, sobrevive a la Noche y conquista el Torneo Mundial.'
  },
  anima: {
    id: 'anima', ver: '2.0.1', out: 'dist/anima', site: BASE + 'anima/', icons: 'pwa-anima',
    name: 'Brazalete del Poder: Ánima', short: 'Ánima', label: 'Brazalete Ánima', tag: 'anima-v', appId: 'com.juanfeliperico.brazalete.anima',
    theme: '#0a0b14', bgAndroid: '#0A0B14', cache: 'bdp-anima-v', legacy: '', exclude: [], accent: '#a42cff',
    saveSuffix: '-anima', apk: 'brazalete-del-poder-anima',
    desc: 'Brazalete del Poder: Ánima. El mismo mundo de Brazaletes con dificultad a tu medida, zonas que se abren con la historia, viñetas de cómic y pausas saludables. Funciona sin internet.',
    og: 'Ánima te espera: elige tu dificultad, sigue la historia viñeta a viñeta y conquista el Torneo Mundial.'
  }
};
