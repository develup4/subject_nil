#!/usr/bin/env bash
# v4(3D)와 v5(2D)를 빌드해서 gh-pages에 올립니다.
#   bash scripts/deploy_web.sh --dry-run   빌드하고 달라진 파일만 보여 줍니다
#   bash scripts/deploy_web.sh             커밋하고 푸시합니다
#   APK=파일.apk bash scripts/deploy_web.sh   안드로이드 앱도 SubjectNil.apk로 함께 올립니다. 없으면 올라가 있는 앱을 그대로 둡니다
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -z "${APK:-}" ] || APK="$(realpath -e "$APK")"
DRY=0; [ "${1:-}" = "--dry-run" ] && DRY=1
if [ -n "$(git -C "$ROOT" status --porcelain)" ] && [ $DRY = 0 ]; then echo "커밋하지 않은 변경이 있습니다. 커밋한 뒤 배포하세요."; exit 1; fi
for d in v4_web_3d v5_web_2d; do
  [ -d "$ROOT/$d/node_modules" ] || (cd "$ROOT/$d" && npm install)
  (cd "$ROOT/$d" && npm run --silent build)
done
SHA="$(git -C "$ROOT" rev-parse --short HEAD)"
OUT="$(mktemp -d)"
git -C "$ROOT" fetch -q origin gh-pages
git -C "$ROOT" worktree add -q --detach "$OUT/site" FETCH_HEAD
trap 'git -C "$ROOT" worktree remove --force "$OUT/site"' EXIT
cd "$OUT/site"
mkdir -p a m 2d/a
cp "$ROOT/v4_web_3d/dist/index.html" index.html
cp "$ROOT/v4_web_3d/dist/files.txt" files.txt # 안드로이드 앱이 새 버전을 알아보는 목록
cp "$ROOT"/v4_web_3d/dist/a/* a/
cp "$ROOT"/v4_web_3d/dist/m/* m/
cp "$ROOT/v5_web_2d/dist/index.html" 2d/index.html
cp "$ROOT"/v5_web_2d/dist/a/* 2d/a/
[ -z "${APK:-}" ] || cp "$APK" SubjectNil.apk
git add -A
if git diff --cached --quiet; then echo "배포된 내용과 같습니다."; exit 0; fi
git diff --cached --stat
[ $DRY = 1 ] && exit 0
git commit -qm "Deploy $SHA"
git push -q origin HEAD:gh-pages
echo "배포했습니다: https://develup4.github.io/subject_nil/"
