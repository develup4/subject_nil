# Subject Nil 웹 3D 버전

플레이: https://develup4.github.io/subject_nil/

## 만들기

```
npm install
pip install fonttools brotli
npm run build        # assets/를 dist/a/로 복사하고 dist/index.html을 만듭니다
```

배포는 저장소 맨 위에서 `bash scripts/deploy_web.sh`를 실행합니다.

## 구성

- `src/engine.js` 렌더링, 카메라, 배우의 이동·회전·시선
- `src/model.js` 캐릭터 모델 읽기, 머리카락과 옷의 흔들림
- `src/scenario.js` 시나리오와 연출. S1~S23은 원작, 3화부터는 새로 쓴 이야기
- `src/story.js` 4화부터 엔딩까지의 이야기
- `src/battle.js` 실시간 전투
- `src/world.js` 배경, `src/ui.js` `src/style.css` 화면
- `assets/` 게임에 들어가는 캐릭터 모델
- `char/` 캐릭터 의상을 만드는 스크립트. VRoid 샘플 VRM(CC0)을 `char/vrm/`에 넣고 `char/all.sh syu riel`처럼 실행합니다.
- `tools/auto.mjs` 자동 완주, `tools/film.mjs` 장면 필름 (Playwright 필요)

## 쓴 것

캐릭터 기본 모델 VRoid 샘플 모델 (pixiv, CC0), three.js (MIT), Hahmlet·IBM Plex Sans KR (OFL 1.1)
