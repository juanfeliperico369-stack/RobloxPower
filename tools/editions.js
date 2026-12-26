// Identidad del juego (nombre, íconos, appId, textos). Desde la 1.2.0 hay UN solo juego: la edición Ánima se unió a este
// (dificultad, modo guiado, viñetas y pausas). «original» es solo el nombre interno, atado a la firma de Android: no se cambia.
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
  }
};
