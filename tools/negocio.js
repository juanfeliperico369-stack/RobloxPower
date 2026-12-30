// Configuración del negocio. Es el ÚNICO archivo que el autor cambia cuando tenga sus cuentas.
// Vacío = el botón no aparece (nunca se muestra un enlace que no existe).
'use strict';
module.exports = {
  precio: '2,99 USD',            // versión completa (compra única)
  donar: '',                     // enlace de donación para la web y PC (Ko-fi, PayPal.me, etc.)
  propina: '0,99 USD',           // en Android/iOS la donación es una compra dentro de la app (lo exigen las tiendas)
  precios: { rastro: '0,49 USD', golpe: '0,49 USD', marco: '0,49 USD', aura: '0,99 USD', gorro: '0,99 USD', mascara: '0,99 USD', tinta: '0,99 USD', capa: '1,49 USD' },
  espera: 45,                    // segundos mínimos entre dos anuncios (uno por nivel, pero nunca más seguidos que esto)
  // Anuncios de las apps (AdMob). Estos son los identificadores de PRUEBA oficiales de Google: cámbialos por los tuyos antes de publicar.
  admob: {
    prueba: true,
    android: { app: 'ca-app-pub-3940256099942544~3347511713', nivel: 'ca-app-pub-3940256099942544/1033173712' },
    ios: { app: 'ca-app-pub-3940256099942544~1458002511', nivel: 'ca-app-pub-3940256099942544/4411468910' }
  },
  // Anuncios de la web (Google H5 Games Ads). Vacío = la web muestra «anuncios de la casa» (sin red y sin rastreo).
  adsense: '',
  // Correo público de contacto (privacidad, menores, errores). Vacío = solo el enlace de GitHub. Usa uno del juego, no el tuyo personal.
  contacto: '',
  // Páginas en las tiendas. Vacío = «Próximamente».
  tiendas: { play: '', ios: '', steam: '', epic: '', microsoft: '', amazon: '', roblox: '' },
  descargas: 'https://github.com/juanfeliperico369-stack/RobloxPower/releases/latest'
};
