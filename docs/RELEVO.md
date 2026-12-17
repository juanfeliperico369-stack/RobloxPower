# RELEVO · estado del proyecto para quien continúe (persona o IA)

**Fecha:** 2026-12-17 · **Rama de trabajo:** `ccr-c09a962e-axs1lp` (fusionada en `main`) · **Versiones:** Original 0.8.1 · Ánima 1.0.0 · reglas 0.8.1.
Lee en este orden: este archivo → `docs/GUIA.md` (manual técnico) → `docs/BITACORA.md` (historial) → `docs/BIBLIA.md` (diseño completo).

## 1. Dónde está todo
| Qué | Dónde |
|---|---|
| Juego web Original | https://juanfeliperico369-stack.github.io/RobloxPower/ (`dist/`) |
| Juego web Ánima | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ (`dist/anima/`) |
| APK/AAB | Releases `v0.8.1` y `anima-v1.0.0` (CI: APK/AAB sin firmar + APK de prueba debug + web.zip). Los **firmados** se entregaron al autor; súbelos a esas Releases a mano o crea los secretos para que CI firme solo. Anterior: `apk-v0.8.0-13` |
| Código | `src/` (core.js reglas · game.js motor · ui.js interfaz · style.css · shell.html) |
| Roblox | `roblox/` (Rojo): Reglas.luau a mano; Datos/Golden generados; 3745 casos Luau = JS |
| Herramientas | `tools/` (build, check, sim, bot, verify, assets, assets-anima, gen-roblox, luacheck, roblox-test.sh, mercado, biblia, evidencia, firmar.sh) |
| Documentos | `docs/` (GUIA, BITACORA, BIBLIA .md/.pdf, PATENTES, DERECHOS-DE-AUTOR, EVIDENCIA, MERCADO-Y-LANZAMIENTO, SEGUNDA-VERSION, RELEVO) · `SECURITY.md` · `LICENSE` · `NOTICE` |

## 2. Rutina de trabajo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 original && node tools/bot.js 3 anima
sh tools/roblox-test.sh            # paridad Luau (descarga Luau 0.745 la primera vez)
node tools/biblia.js && node tools/evidencia.js   # documentos generados
```
Publicar: subir `VERSION` (core.js) y/o `ver` de Ánima (`tools/editions.js`) → build → commit en la rama → *fast-forward* de `main` → copiar `dist/` a la rama `gh-pages` → `node tools/verify.js` (y `…/anima/`). Al cambiar `dist/` en `main`, GitHub Actions compila los APK/AAB de las dos ediciones.

## 3. Firmas de Android (IMPORTANTE)
- Dos llaves RSA-4096 en PKCS12: `bdp-original.p12` (alias `bdp-original`) y `bdp-anima.p12` (alias `bdp-anima`). **No están en el repositorio**: se entregaron al autor con sus claves. Si se pierden, no se pueden publicar actualizaciones de esas apps en Google Play.
- El proxy del entorno de la IA no permite crear secretos de GitHub Actions, por eso el workflow publica APK/AAB «sin firmar» y se firman con `tools/firmar.sh`. **Para que GitHub firme solo:** en *Settings → Secrets and variables → Actions* crear `BDP_ORIGINAL_KEYSTORE` (contenido del .p12 en base64: `base64 -w0 bdp-original.p12`), `BDP_ORIGINAL_PASSWORD`, `BDP_ANIMA_KEYSTORE`, `BDP_ANIMA_PASSWORD`.
- Para Google Play conviene activar *Play App Signing* y subir el AAB firmado con estas llaves (quedan como llaves de subida).

## 4. Seguridad aplicada en esta sesión
Ver `SECURITY.md`. Resumen: `migrate()` endurecida (sin prototipos, listas blancas, números acotados, 512 KB), escape/`textContent` en la interfaz, CSP por hash, ganchos de QA solo con `?qa=1`, service worker que solo guarda su lista y no pisa otra edición, acciones de GitHub por SHA y con permisos mínimos, CodeQL, Dependabot, pruebas en CI, servidor de Roblox con validación de argumentos y tope de acciones.
Ajustes del repositorio: **activados** escaneo de secretos y *push protection*. **Pendiente manual del autor** (el proxy de la IA no lo permite): *Settings → Code security*: Dependabot alerts y security updates, *Private vulnerability reporting*; *Settings → Branches*: regla para `main` sin *force-push* ni borrado; *Settings → Secrets*: los 4 secretos de firma (§3).

## 5. Pendiente (prioridad)
1. **Roblox Studio:** mapas 3D de 8 zonas, combate con *hitboxes* en el servidor, la Noche multijugador, interfaz, bloqueo de sesión en DataStore, Developer Products reales.
2. Pruebas con jugadores reales (beta 50–200 personas) y ajustar ritmo (el simulador es más eficiente que una persona).
3. Idiomas EN/PT. 4. Temporadas. 5. Registro DNDA y marca SIC (ver documentos). 6. Llevar a la Original lo mejor de Ánima si el autor lo aprueba.

## 6. Respuesta técnica: ¿3D sin Roblox y «copiar y pegar» a Roblox?
- **Lo que sí se copia tal cual:** las **reglas** (`core.js`: fórmulas, economía, historia, torneo, guardado). Ya están traducidas a Luau y verificadas con 3745 casos idénticos; en otro motor JS (Motor City / three.js) se usan sin cambios.
- **Lo que hay que rehacer:** el **render** (hoy Canvas 2D 2.5D), la **cámara**, la **física/colisiones**, la **interfaz** y el **combate en tiempo real**. Para un 3D propio fuera de Roblox lo natural es montar `core.js` sobre la vista three.js o WebGL de Motor City (que ya tiene cámaras en tercera/primera persona): estimado 4–8 semanas para un corte jugable de Plaza + Dojo + Tierras + Torneo.
- **Roblox no ejecuta JavaScript ni nuestro Canvas**: todo allí es Luau con su motor. Pero **no hace falta verse genérico**: mallas, texturas, iluminación, partículas, contornos (`Highlight`) y la interfaz se hacen con el arte y la paleta propios. El estilo es nuestro; el motor es de Roblox.
- **Conclusión:** «copiar y pegar» funciona para la lógica (hecho); el aspecto 3D se reconstruye una vez por plataforma, guiado por la Biblia y con el mismo núcleo, para que todas las versiones sean el mismo juego.
