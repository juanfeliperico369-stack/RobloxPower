# Seguridad · Brazaletes del Poder

## Reportar una vulnerabilidad
Abre un *issue* **sin detalles explotables** pidiendo un canal privado, o usa «Report a vulnerability»
(GitHub Security Advisories) en la pestaña *Security* del repositorio. Respuesta objetivo: 7 días.
No publiques datos de jugadores ni pruebas contra cuentas reales.

## Qué protege el juego (v2.1.0)
| Riesgo | Defensa |
|---|---|
| Partida importada o `localStorage` manipulado (XSS, *prototype pollution*, números imposibles) | `migrate()` limpia todo dato externo: sin claves `__proto__/constructor/prototype`, profundidad ≤ 8, tamaños acotados, cada campo validado contra listas (orígenes, zonas, títulos, finales, misiones, ligas…), nombres de bots `^[A-Za-z0-9_]{1,24}$`, números finitos y no negativos. Archivo máx. 512 KB. Pruebas: `tools/sim.js` (1b), bot de navegador y `PruebasNucleo.luau`. |
| Inyección en la interfaz | Textos de estado se escapan (`esc`) o se insertan con `textContent` (avisos, susurros, banners). |
| Scripts ajenos | CSP estricta en `<meta>`: `default-src 'none'`, scripts solo por **hash SHA-256** calculado al compilar, sin `eval`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `connect-src 'self'`. `tools/check.js` falla si un script no está en la CSP. |
| Vista 3D (beta) | Página aparte con su propia CSP por hash y **`connect-src 'none'`** (no se conecta a nada); lee y escribe la partida solo con `deserialize`/`serialize` del núcleo (pasa por `migrate()`); textos de personajes con `textContent`; sin partida entra en modo visita y no escribe nada. `tools/check.js` y `tools/bot3d.js` lo comprueban. |
| Ganchos de prueba expuestos | `window.__bdp` y `window.__bdp3d` solo existen con `?qa=1` (bots de QA). |
| Caché del service worker | Solo guarda la portada y los archivos de su lista; cada idioma tiene su caché y su alcance (`bdp-original-v*`); no toca otras rutas ni orígenes. |
| Medición de la beta (F4, 0.13) | `bdp.med*` en el `localStorage` del equipo: los 6 pasos del embudo y los días jugados, contados desde el primero. Sin nombre, identificador, fecha exacta, red ni envío: el probador ve el código en Ajustes y lo copia solo si quiere. |
| Cadena de suministro | Sin librerías en el juego. Acciones de GitHub fijadas por SHA, permisos mínimos (`contents: read`, escritura solo para publicar releases), Dependabot y CodeQL. |
| Firmas del APK | Una llave RSA-4096, **fuera del repositorio** (la de la edición Ánima, retirada en 1.2.0, ya no firma nada). `.gitignore` bloquea `*.p12`, `*.jks`, `*.keystore`, `.env`. |
| Roblox (servidor) | El servidor es la autoridad: las estaciones del mundo 3D (`ProximityPrompt`) las aplica el servidor, que comprueba la distancia y el mismo tope de ritmo; acciones remotas solo con números/textos cortos, tope 25 acciones/s + tope por acción, nada que dé recursos se acepta del cliente (combate, cofres, pesca, torneo), compras idempotentes por `PurchaseId`, partidas cargadas pasan por `Reglas.migrate`. |

## Añadido en 1.0.0
| Riesgo | Defensa |
|---|---|
| Programa de escritorio | Ventana sin acceso a Node, aislada y en caja de arena; protocolo propio que no sale de su carpeta; los enlaces externos se abren en el navegador; todo permiso se niega salvo copiar texto y pantalla completa |
| Juego en compañía | Conexión directa con código de invitación; solo frases seguras; cada mensaje se valida. Quien está en tu sala puede conocer tu dirección IP: se avisa en el juego y en la página oficial |
| Compras y anuncios en la app | Las confirma la tienda; la compra pendiente no entrega nada. Anuncios como contenido infantil, sin personalizar y sin identificador de publicidad del teléfono |
| Límite conocido | Sin servidor propio, alguien con un teléfono modificado podría desbloquearse la versión completa. No afecta a los demás |

## Añadido en 2.1.0 (La Tira)
| Riesgo | Defensa |
|---|---|
| Aviso de Android | Receptor privado (no exportado), sin servicios encendidos y sin permiso de internet nuevo. Solo pide permiso para notificar, y únicamente si el jugador lo enciende |
| Cuentas hechas fuera del juego (Java o *service worker*) | Al volver pasan por `tiraVuelve()` y `cleanTira()`: enteros con tope, máximo 40.000 viñetas. Tope de 8 horas sin tocar |
| Ventanita del PC | Solo se permite la ventana `about:blank` llamada `tira`, sin Node, aislada y en caja de arena. Las demás se siguen abriendo en el navegador |
| Trampa conocida | Adelantar el reloj del teléfono da hasta 8 horas de La Tira. No afecta a otros jugadores |
Pruebas: `node tools/tira-android.js` y `node tools/bot-brazalete.js`.

## Añadido en 2.0.0 (auditoría del 26-dic)
| Riesgo | Defensa |
|---|---|
| Partida dañada | Nunca se pisa: se aparta una copia (`bdp.danada`), se avisa y se puede descargar. En Roblox se copia con otra clave y se expulsa al jugador con una explicación, en vez de darle una partida nueva |
| Cerrar el juego o perder la conexión en el torneo | El torneo se anula: sin premio y sin castigo |
| Dos pestañas o memoria llena | Manda la última pestaña y la otra deja de escribir; si no se puede guardar, se avisa y se propone exportar (`src/guardia.js`) |
| Archivo importado con compras | Las compras del archivo se descartan: solo vuelven con la cuenta de la tienda |
| Invitado tramposo en compañía | Una entrega por segundo y con tope; el código avisa que lleva la dirección de red |
| Nombres ofensivos | Raíces y palabras enteras, también con números o espacios; ya no bloquea «Sexto» o «Maricarmen» |
Prueba: `node tools/bot-guardado.js`, también en GitHub.

## Pendiente conocido
- Roblox: probar en Studio (el bloqueo de sesión y el combate en el servidor ya están en código).
- GitHub Pages no permite encabezados HTTP propios; `dist/_headers` los deja listos para Netlify/Cloudflare Pages (incluye `frame-ancestors 'none'`).
- El juego web es 100 % local: quien controla su navegador puede editar su propia partida (no afecta a nadie más). El ranking global solo será confiable en Roblox (servidor).

## Firmas (huellas SHA-256 de los certificados)
- Original `com.juanfeliperico.brazaletes`: `90:0B:49:9E:5E:B7:13:0A:A6:4C:9F:25:B0:FF:B1:C8:46:3A:20:71:EA:7F:90:55:C9:67:AA:27:58:84:22:4E`
- Ánima, retirada en 1.2.0, `com.juanfeliperico.brazalete.anima`: `DD:E2:35:6B:9A:EF:73:09:43:7F:EB:F2:6D:EC:0F:12:A1:13:94:59:02:B5:C6:48:17:14:E2:79:6F:AE:84:60`

Un APK con otra huella **no es oficial**. Los APK marcados «prueba» (firmados con una llave de prueba para instalar y probar) tampoco lo son: antes de publicar, firma con las llaves oficiales (`tools/firmar.sh`).
