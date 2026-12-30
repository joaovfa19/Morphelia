#!/bin/bash
# Precisa (Ubuntu): aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk
# Uso: CHAVE=/caminho/da/pasta/chave bash monta.sh
set -e; CH="${CHAVE:?diga onde está a pasta chave/ do Morphelia-projeto-e-chave.zip}"; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; rm -rf obra; mkdir -p obra/c ../saida
[ -f $CH/morphelia.jks ] || { echo "FALTA a chave de assinatura em $CH. Sem ela, o celular não aceita atualizar por cima."; exit 1; }
aapt package -f -m -J obra -M AndroidManifest.xml -S res -A assets -I $J -0 arsc -F obra/a.apk
javac -nowarn --release 8 -cp $J -d obra/c $(find src obra -name '*.java') 2>&1 | grep -v -i warning || true
dalvik-exchange --dex --min-sdk-version=26 --output=obra/classes.dex obra/c
(cd obra && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 obra/a.apk obra/b.apk
V=$(grep -oP 'versionName="\K[^"]+' AndroidManifest.xml)
apksigner sign --ks $CH/morphelia.jks --ks-pass file:$CH/senha.txt --out ../saida/Morphelia.apk obra/b.apk
rm -f ../saida/*.idsig; apksigner verify --print-certs -v ../saida/Morphelia.apk | head -8
