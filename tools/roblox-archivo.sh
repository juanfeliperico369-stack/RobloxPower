#!/bin/sh
# Arma la versión para Roblox en un solo archivo que se abre con doble clic en Roblox Studio (sin pruebas ni datos de prueba).
# Uso: sh tools/roblox-archivo.sh   →   build/roblox/brazaletes-del-poder-para-roblox.rbxl
# Usa Rojo 7.5.1 oficial (Linux), con su huella comprobada. En otro sistema: ROJO=/ruta/a/rojo sh tools/roblox-archivo.sh
set -e
cd "$(dirname "$0")/.."; C=.cache/rojo; mkdir -p "$C" build/roblox
if [ -z "$ROJO" ]; then ROJO="$C/rojo"
  if [ ! -x "$ROJO" ]; then curl -sSL -o "$C/r.zip" https://github.com/rojo-rbx/rojo/releases/download/v7.5.1/rojo-7.5.1-linux-x86_64.zip
    echo "0d600df6c4c48a9d09c701d0c2a109c55c2db833cd9766fd7d1e6e2684843d53  $C/r.zip" | sha256sum -c - >/dev/null; python3 -I -c "import zipfile,sys;zipfile.ZipFile(sys.argv[1]).extract('rojo',sys.argv[2])" "$C/r.zip" "$C"; chmod +x "$ROJO"; fi; fi
"$ROJO" build roblox/publicar.project.json -o build/roblox/brazaletes-del-poder-para-roblox.rbxl
ls -la build/roblox | tail -1
