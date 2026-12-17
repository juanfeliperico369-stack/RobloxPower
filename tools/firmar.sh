#!/bin/sh
# Firma fuera de GitHub un APK/AAB «sin firmar» publicado por el workflow (cuando el repositorio no tiene los secretos).
# Uso: sh tools/firmar.sh <llave.p12> <alias> <archivo-sin-firmar.apk|.aab> [salida]
# La clave se pide por la variable de entorno BDP_CLAVE (nunca en la línea de comandos ni en el historial).
# Descarga una sola vez las build-tools oficiales de Android (apksigner) en .cache/android-build-tools.
set -e
KS="$1"; ALIAS="$2"; IN="$3"; OUT="${4:-$(echo "$IN" | sed 's/-sin-firmar//')}"
[ -f "$KS" ] && [ -n "$ALIAS" ] && [ -f "$IN" ] || { echo "uso: BDP_CLAVE=... sh tools/firmar.sh llave.p12 alias archivo [salida]"; exit 1; }
[ -n "$BDP_CLAVE" ] || { echo "Falta la variable BDP_CLAVE con la clave de la llave"; exit 1; }
cd "$(dirname "$0")/.." >/dev/null; ROOT=$(pwd); cd - >/dev/null
BT="$ROOT/.cache/android-build-tools"
if [ ! -x "$BT/apksigner" ]; then
  mkdir -p "$BT.tmp" && curl -sSL -o "$BT.tmp/bt.zip" https://dl.google.com/android/repository/build-tools_r34-linux.zip
  python3 -c "import zipfile,sys;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])" "$BT.tmp/bt.zip" "$BT.tmp"
  rm -rf "$BT" && mv "$BT.tmp/android-14" "$BT" && rm -rf "$BT.tmp" && chmod +x "$BT/apksigner" "$BT/zipalign"
fi
case "$IN" in
  *.apk)
    "$BT/zipalign" -c -p 4 "$IN" >/dev/null 2>&1 || { "$BT/zipalign" -f -p 4 "$IN" "$IN.alineado" && IN="$IN.alineado"; }
    "$BT/apksigner" sign --ks "$KS" --ks-type PKCS12 --ks-pass env:BDP_CLAVE --ks-key-alias "$ALIAS" --v4-signing-enabled false --out "$OUT" "$IN"
    "$BT/apksigner" verify --verbose --print-certs "$OUT" | grep -E "Verified using|Signer #1 certificate (DN|SHA-256)" ;;
  *.aab)
    cp "$IN" "$OUT" && jarsigner -keystore "$KS" -storetype PKCS12 -storepass:env BDP_CLAVE "$OUT" "$ALIAS" >/dev/null
    jarsigner -verify "$OUT" | tail -1 ;;
  *) echo "Solo .apk o .aab"; exit 1 ;;
esac
rm -f "$3.alineado"
echo "Firmado: $OUT"
