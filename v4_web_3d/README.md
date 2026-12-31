# Subject Nil 웹 3D 버전

플레이: https://develup4.github.io/subject_nil/

## 조작

| | PC | 폰 |
|---|---|---|
| 인물 바꾸기 | Tab, Q W E R | 인물이나 초상화 누르기 |
| 이동, 공격 | 칸이나 적 클릭 (좌, 우) | 칸이나 적 누르기, 또는 인물에서 끌기 |
| 스킬 | 1~5를 누른 채 겨누고 떼기 | 누르면 자동 조준, 끌면 직접 조준 |
| 공격, 방어, 휴식, 민트, 자동 | A, D, Z, X, C | 버튼 |
| 위험한 동료 부르기 | 스페이스 | ! 표시가 뜬 인물 누르기 |
| 모두 선택 | F | 모두 선택 |

## 음악

`music/`의 곡은 2004년 아마추어 게임 제작 사이트 창조도시(ACOC)가 공개한 음악 모음(ACOC RTP)에서 왔습니다. 저작권은 만든 분들에게 있습니다.

| 파일 | 곡 | 만든 사람 | 원작에서 |
|---|---|---|---|
| battle | Chaos | Blood Moon (Ins. Mine) | 전투 |
| credit | Lunar Tears | Blood Moon (Ins. Mine) | 크레딧 |
| tension | Above Rubies | Rubie (Ins. Mine) | 집, 묘지 |
| town | 출처 확인 못 함 | | 시장 |
| panic | 출처 확인 못 함 | | 낯선 여행자 |
| title | Sadness Theme | Team 1 | C++ 리메이크 타이틀 |
| boss | The Goddess of Victory | Blood Moon (Ins. Mine) | |
| resolve | Defiance Rhapsody | Blood Moon (Ins. Mine) | |
| win, over | Symphony of Victory, Eternar Life | Blood Moon (Ins. Mine) | |
| sad | The Sadness | Leidian (Ins. Mine) | |
| fair | Songs from Flourish Town | Leidian (Ins. Mine) | |
| dream, forest | In The Dream, Lights of Forest | Rubie (Ins. Mine) | |
| ice, night | Fairy of Ice, Lonely Hearts | M2U (Ins. Mine) | |
| happy | Happy | Team 1 | |
| field | Traveller's Adventure | Mr^Lee (Ins. Mine) | |
| cave | Ice Cave | KOS (Ins. Mine) | |
| battle2 | Battle Theme | Shafkin | |
| rush | Challenge Theme | Team 1 | |
| agony, karma | Endless agony, karma | blitz (Team 3) | |
| march | Challenge (RPG Maker RTP) | 안지환 | |
| memory, dread | Sadness Theme (sunbi), Tension Theme | Team 3 | |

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
- `tools/auto.mjs` 자동 완주(마지막 인자에 ms를 주면 손조작 흉내), `tools/micro.mjs` 키보드·터치 조작 확인, `tools/film.mjs` 장면 필름 (Playwright 필요)

## 쓴 것

캐릭터 기본 모델 VRoid 샘플 모델 (pixiv, CC0), three.js (MIT), Hahmlet·IBM Plex Sans KR (OFL 1.1)
