#!/bin/sh
# Arma el proyecto Android (Capacitor 9) y compila AAB, APK sin firmar y APK de prueba.
# Uso: sh tools/android.sh     (necesita Node 24+, Java 21 y ANDROID_HOME)
# BDP_CANAL=tienda sh tools/android.sh <edición> arma la Versión de Pago para Amazon (Fire): sin compras, sin anuncios y todo desbloqueado.
# Lo usan igual la CI y cualquier equipo. Salida: build/android/salida/
set -e
ED="${1:-original}"; cd "$(dirname "$0")/.."; ROOT=$(pwd); CANAL="${BDP_CANAL:-android}"; T="build/android/$ED"
[ -n "$ANDROID_HOME" ] || { echo "Falta ANDROID_HOME"; exit 1; }
rm -rf "$T"; mkdir -p "$T" build/android/salida
BDP_CANAL="$CANAL" BDP_SALIDA="$T/web" node tools/build.js "$ED" >/dev/null
eval "$(node -e "
  const E = require('./tools/editions')['$ED'], N = require('./tools/negocio'), fs = require('fs');
  const v = E.ver || fs.readFileSync('src/core.js', 'utf8').match(/VERSION = '([^']+)'/)[1], [a, b, c] = v.split('.').map(Number);
  const o = { DIR: E.out.replace(/^dist/, '$T/web'), NOMBRE: E.label, APPID: E.appId, VER: v, CODE: a * 10000 + b * 100 + c, ICONOS: E.icons, APK: E.apk, FONDO: E.bgAndroid, ADMOB: N.admob.android.app };
  for (const k in o) console.log(k + \"='\" + o[k] + \"'\");")"
mkdir "$T/app"; cp -r "$DIR/." "$T/app/www"; rm -rf "$T/app/www/_headers" "$T/app/www/.nojekyll" "$T/app/www/sw.js"
cd "$T/app"
echo '{"name":"bdp-android","private":true,"version":"1.0.0"}' > package.json
PLUG="@capgo/native-purchases@9.0.1 @capacitor-community/admob@9.1.2"; [ "$CANAL" = android ] || PLUG=
npm i --no-audit --no-fund --ignore-scripts --silent @capacitor/core@9.2.1 @capacitor/cli@9.2.1 @capacitor/android@9.2.1 @capacitor/filesystem@9.0.0 @capacitor/share@9.0.3 $PLUG
npx cap init "$NOMBRE" "$APPID" --web-dir www | tail -1
npx cap add android | tail -1
cp -r "$ROOT/$ICONOS/android/res/." android/app/src/main/res/
F=android/app/src/main/res/values/ic_launcher_background.xml; [ ! -f "$F" ] || sed -i "s/#[0-9A-Fa-f]\{6\}/$FONDO/" "$F"
sed -i "s/versionCode [= ]*[0-9]\+/versionCode = $CODE/; s/versionName [= ]*\"[^\"]*\"/versionName = \"$VER\"/" android/app/build.gradle
# La Tira en la barra de notificaciones (android/java): se copia al proyecto, se declara y se registra en la actividad.
JV=android/app/src/main/java/$(echo "$APPID" | tr . /); cp "$ROOT"/android/java/*.java "$JV/"; cp "$ROOT/android/ic_tira.xml" android/app/src/main/res/drawable/
sed -i "s/^package .*;/package $APPID;/" "$JV"/Tira*.java; sed -i 's/^\( *\)super.onCreate(savedInstanceState);/\1registerPlugin(TiraPlugin.class);\n&/' "$JV/MainActivity.java"; grep -q TiraPlugin "$JV/MainActivity.java"
# AdMob: identificador de la app (obligatorio) y anuncios aptos para todo público. Se quita el identificador de publicidad del teléfono.
node -e "
  const fs = require('fs'), f = 'android/app/src/main/AndroidManifest.xml'; let s = fs.readFileSync(f, 'utf8');
  if (!/xmlns:tools/.test(s)) s = s.replace('<manifest ', '<manifest xmlns:tools=\"http://schemas.android.com/tools\" ');
  s = s.replace('</application>', '    <meta-data android:name=\"com.google.android.gms.ads.APPLICATION_ID\" android:value=\"$ADMOB\" />\n    </application>\n    <uses-permission android:name=\"com.google.android.gms.permission.AD_ID\" tools:node=\"remove\" />');
  s = s.replace('</application>', '    <receiver android:name=\".TiraAviso\" android:exported=\"false\" />\n    </application>\n    <uses-permission android:name=\"android.permission.POST_NOTIFICATIONS\" />');
  s = s.replace(/android:allowBackup=\"[^\"]*\"/, 'android:allowBackup=\"true\"'); fs.writeFileSync(f, s);
  const g = 'android/variables.gradle'; if (fs.existsSync(g)) { let v = fs.readFileSync(g, 'utf8').replace(/minSdkVersion = \d+/, 'minSdkVersion = 26'); fs.writeFileSync(g, v); }"
npx cap sync android | tail -4
cd android; chmod +x gradlew
# El repositorio de librerías a veces responde «demasiadas peticiones» (429): se reintenta hasta tres veces.
n=1; until ./gradlew assembleRelease bundleRelease assembleDebug --no-daemon -q; do [ $n -lt 3 ] || exit 1; echo "Reintento $n…"; sleep $((n * 45)); n=$((n + 1)); done
[ "$CANAL" = android ] || APK="$APK-$CANAL"
N="$ROOT/build/android/salida/$APK-v$VER"
cp app/build/outputs/apk/release/app-release-unsigned.apk "$N-sin-firmar.apk"
cp app/build/outputs/bundle/release/app-release.aab "$N-sin-firmar.aab"
cp app/build/outputs/apk/debug/app-debug.apk "$N-prueba-debug.apk"
ls -la "$ROOT/build/android/salida" | grep "$APK"
