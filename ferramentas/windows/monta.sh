#!/bin/bash
# Uso: monta.sh electron-vXX-win32-x64.zip   (Precisa: nsis, node, npm i resedit)
set -e; cd "$(dirname "$0")"; V=$(node -p "require('./app/package.json').version"); rm -rf obra; mkdir -p obra/Morphelia ../saida
unzip -q "$1" -d obra/Morphelia; cd obra/Morphelia; mv electron.exe Morphelia.exe; rm -f resources/default_app.asar
find locales -type f ! -name 'pt-BR.pak' ! -name 'en-US.pak' ! -name 'es*.pak' ! -name 'fr.pak' -delete
cp -r ../../app resources/app; cp ../../../comum/LICENCA-*.txt .; cd ../..; node exe.mjs obra/Morphelia/Morphelia.exe $V
makensis -V2 -INPUTCHARSET UTF8 -DVERSAO=$V instalador.nsi
