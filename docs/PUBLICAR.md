# Publicar paso a paso · lo que hace el autor

Todo lo que está aquí necesita tu identidad, tu tarjeta o tu firma. El código ya está listo para recibirlo.

## 1. Un solo archivo para tus cuentas: `tools/negocio.js`
| Campo | Qué pones | Mientras esté vacío |
|---|---|---|
| `donar` | Tu enlace de donación (Ko-fi, PayPal.me u otro) | El botón no aparece |
| `admob` | Tus identificadores de AdMob y `prueba: false` | Salen anuncios **de prueba de Google**, que no pagan |
| `adsense` | Tu cuenta de Google para anuncios en juegos web | La web muestra anuncios de la casa |
| `tiendas` | El enlace de tu ficha en cada tienda | Dice «Próximamente» |

Después: `node tools/build.js && node tools/check.js`, y a `main`. La página y los paquetes se rehacen.

## 2. Llaves de Android
Te entregué dos llaves con sus claves. **Guarda dos copias fuera del computador**: si se pierden, no podrás actualizar la app.
En GitHub → *Settings → Secrets and variables → Actions*, crea cuatro secretos: `BDP_ORIGINAL_KEYSTORE`, `BDP_ORIGINAL_PASSWORD`, `BDP_ANIMA_KEYSTORE` y `BDP_ANIMA_PASSWORD`. Los dos `KEYSTORE` llevan el archivo en base64 (`base64 -w0 bdp-original.p12`).

## 3. Google Play (primero la Original)
1. Crea la cuenta y la app: nombre, español como idioma principal, juego, gratis.
2. En *Monetización*, crea los productos de `docs/PRODUCTOS.csv` con el **mismo id**. `completo` y las piezas se compran una vez; `propina` se puede repetir.
3. Sube el archivo `.aab` a la **prueba cerrada**, con 20 correos invitados. Deben quedar mínimo 12 inscritos durante 14 días seguidos.
4. Prueba con una cuenta de prueba: comprar, cerrar, reinstalar y «Recuperar mis compras».
5. Declara: contiene anuncios, compras dentro de la app y público mixto con menores. Privacidad: `https://juanfeliperico369-stack.github.io/RobloxPower/oficial/#privacidad`.
6. Datos que se declaran: Google AdMob puede recibir la dirección IP y datos técnicos. El juego no recoge nada.

## 4. Versión de Pago
| Tienda | Comando | Qué subes |
|---|---|---|
| Steam y Epic | `node tools/pc.js original win32 x64 tienda` (y `linux`; `darwin` desde una Mac) | La carpeta descomprimida, con la herramienta de cada tienda |
| Microsoft Store | El mismo paquete de Windows | Hay que convertirlo en instalador MSIX con *MSIX Packaging Tool* |
| Amazon (Fire) | `BDP_CANAL=tienda sh tools/android.sh original` | El APK, firmado con `tools/firmar.sh` |

**No subas estos paquetes a GitHub:** traen todo abierto y son los que se venden.

## 5. iOS
Necesita una Mac con Xcode y la cuenta de Apple. En una carpeta con la web del canal `ios` (`BDP_CANAL=ios BDP_SALIDA=build/ios/web node tools/build.js original`):
1. Instala los mismos complementos que `tools/android.sh`, cambiando `@capacitor/android` por `@capacitor/ios`, y corre `npx cap add ios`.
2. En `Info.plist` pon `GADApplicationIdentifier` con tu identificador de AdMob.
3. Crea los productos en App Store Connect con los mismos ids.
4. Prueba en un iPhone real antes de enviar. **Esta parte está preparada, pero no se ha probado.**

## 6. Programas de Windows y Mac sin firma
Las descargas directas funcionan, pero el sistema avisa que el autor es desconocido. En Windows: *Más información → Ejecutar de todas formas*. En Mac: *Ajustes → Privacidad y seguridad → Abrir igualmente*. Se quita con un certificado para Windows (se paga cada año) y con la cuenta de Apple.

## 7. Derechos y marca
Antes de la etapa 2: registro de la obra en la DNDA y búsqueda de marca en la SIC. Pasos en `docs/DERECHOS-DE-AUTOR.md`.

## 8. Roblox
`docs/PLAN-ROBLOX.md`.
