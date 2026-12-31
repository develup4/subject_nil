#!/usr/bin/env bash
# V4 웹 빌드를 그대로 담은 안드로이드 앱(APK)을 만듭니다. 설치한 앱은 켜져 있는 동안 사이트에서 바뀐 파일만 받고, 타이틀에서 바로 바꾸거나 다음에 켤 때 씁니다.
# 그래서 게임을 고쳤을 때는 deploy_web.sh만 하면 되고, 앱 껍데기(android/)를 고쳤을 때만 다시 만들면 됩니다.
#   bash scripts/build_apk.sh [결과 파일]
# 필요한 도구(우분투): apt-get install aapt apksigner zipalign libandroid-23-java dalvik-exchange default-jdk-headless
# 서명 키: NIL_KEYSTORE에 파일 경로, NIL_KEYPASS에 비밀번호. 앱을 덮어써서 업데이트하려면 늘 같은 키여야 합니다. 저장소에는 넣지 마세요.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; V4="$ROOT/v4_web_3d"; A="$V4/android"
JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
: "${NIL_KEYSTORE:?서명 키 파일 경로가 필요합니다}" "${NIL_KEYPASS:?서명 키 비밀번호가 필요합니다}"
VER="$(node -p "require('$V4/package.json').version")"; IFS=. read -r a b c <<<"$VER"; CODE=$((a*10000+b*100+c))
OUT="$(realpath -m "${1:-$ROOT/SubjectNil-$VER.apk}")"
[ "${SKIP_WEB:-0}" = 1 ] || (cd "$V4" && npm run --silent build)
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT; mkdir -p "$T/assets/www" "$T/cls"
cp "$V4/dist/index.html" "$V4/dist/files.txt" "$T/assets/www/"; cp -r "$V4/dist/a" "$V4/dist/m" "$T/assets/www/"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$T/cls" $(find "$A/java" -name '*.java') 2> >(grep -v "warning\|^Picked\|^Note" >&2 || true)
dalvik-exchange --dex --min-sdk-version=26 --output="$T/classes.dex" "$T/cls" 2> >(grep -v "^Picked" >&2 || true)
aapt package -f -M "$A/AndroidManifest.xml" -S "$A/res" -A "$T/assets" -I "$JAR" -0 mp3 --min-sdk-version 26 --target-sdk-version 34 --version-code "$CODE" --version-name "$VER" -F "$T/u.apk"
(cd "$T" && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/u.apk" "$T/z.apk"
apksigner sign --ks "$NIL_KEYSTORE" --ks-pass env:NIL_KEYPASS --out "$OUT" "$T/z.apk"
apksigner verify "$OUT"; rm -f "$OUT.idsig"; echo "$OUT  $(du -h "$OUT" | cut -f1)  $VER ($CODE)"
