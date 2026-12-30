# Subject Nil 2D (v5)

원작 시나리오 S#1부터 S#23까지를 2D 턴제 SRPG로 다시 만든 버전입니다. 브라우저에서 바로 실행됩니다.

- 실행: https://develup4.github.io/subject_nil/2d/
- 전투: TP로 걷고 공격하며, 싸울수록 소울이 쌓입니다. 소울 120에서 오의를 쓸 수 있습니다. 슈린츠는 소울이 150이 되면 폭주합니다.
- 설정에서 전투 흐름을 턴제와 실시간 중에 고를 수 있습니다.
- 조작: 터치, 마우스, 키보드(방향키, Enter, Esc, S 어빌리티, C 아이템, D 방어, E 회피, Z 휴식)

## 폴더

- `src/` 게임 코드. 외부 엔진 없이 Canvas 2D로 그립니다.
  - `g.js` 엔진, 광원, 효과 / `skin.js` UI 그림 / `ui.js` 대화와 메뉴 / `battle.js` 전투 / `scen.js` 시나리오 / `data.js` 수치 / `main.js` 타이틀, 지도, 파티, 상점
- `assets/` 배경, 도트, 일러스트
- `tests/` 자동 완주(`auto.mjs`)와 화면 확인. Playwright 필요
- `tools/build.py` 빌드
- `tools/art/` 배경, 도트, 일러스트를 만드는 도구. `v4_web_3d`의 3D 소스와 모델을 불러와 굽기 때문에 `v4_web_3d`에서도 `npm install`이 필요합니다.
- `dist/` 빌드 결과(커밋하지 않음)

## 빌드

```
npm install
pip install fonttools brotli
npm run build        # dist/index.html, dist/a/
npm test             # 처음부터 끝까지 자동 진행
```

그림을 다시 구울 때: `node tools/art/spr.mjs syu && python3 tools/art/pspr.py syu` (numpy, scipy, Pillow 필요). 결과는 `assets/`에 저장됩니다.

## 출처

전투 방식과 화면 구성은 2000년대 초 국산 턴제 SRPG를 참고했습니다. 다른 게임의 코드, 그림, 음악, 이름은 들어 있지 않습니다. 캐릭터 기본 모델은 VRoid 샘플 모델(pixiv, CC0)이고, 글꼴은 Hahmlet과 IBM Plex Sans KR(SIL OFL 1.1)입니다.
