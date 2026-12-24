#!/bin/bash
# Builds and signs MastiMela.apk. Needs: openjdk, aapt, dalvik-exchange, zipalign, apksigner, android-sdk-platform-23
set -e; cd "$(dirname "$0")"
# The signing key and its password are not in git. Put key.jks here, and the password in key.pass or MELA_KEY_PASS.
[ -f key.jks ] || { echo "key.jks is missing. Copy it in first, a new key would break updates."; exit 1; }
[ -n "$MELA_KEY_PASS" ] || { [ ! -f key.pass ] || MELA_KEY_PASS=$(cat key.pass); }
[ -n "$MELA_KEY_PASS" ] || { echo "Set MELA_KEY_PASS or create key.pass."; exit 1; }; export MELA_KEY_PASS
J=/usr/lib/android-sdk/platforms/android-23/android.jar; B=build; rm -rf $B; mkdir -p $B/obj $B/gen $B/assets/www dist
cp -r web/* $B/assets/www/;
javac -nowarn -source 8 -target 8 -bootclasspath $J -encoding UTF-8 -d $B/obj java/uk/co/mahemishra/mela/*.java 2>&1 | grep -vE "Picked|warning|^$" || true
dalvik-exchange --dex --min-sdk-version=26 --output=$B/classes.dex $B/obj 2>&1 | grep -v Picked || true
aapt package -f -M java/AndroidManifest.xml -S res -A $B/assets -I $J -F $B/u.apk
(cd $B && aapt add u.apk classes.dex >/dev/null); zipalign -f 4 $B/u.apk $B/a.apk
apksigner sign --ks key.jks --ks-pass env:MELA_KEY_PASS --key-pass env:MELA_KEY_PASS --min-sdk-version 26 --v4-signing-enabled false --out dist/MastiMela.apk $B/a.apk 2>&1 | grep -v Picked || true
apksigner verify --verbose --min-sdk-version 26 dist/MastiMela.apk 2>&1 | grep -E "^Verif|ERROR|DOES NOT" ; ls -l dist
