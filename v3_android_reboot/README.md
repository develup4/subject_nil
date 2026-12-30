# Subject Nil 리부트 (2026)
2003~2005년 VB6/DirectX7 버전을 안드로이드용으로 다시 만든 프로젝트입니다.

- `game/src/scenario.js` 대본과 연출 (S#1~S#23)
- `game/src/battle.js` 실시간 TP 전투, 캐릭터·스킬·적 수치
- `game/src/world.js` 맵과 조명 / `engine.js` 렌더러·이펙트 / `audio.js` 음악·효과음 / `ui.js` 화면
- `game/assets` 도트와 일러스트 / `game/tools/sprites.py`, `color.py` 원본에서 뽑아내는 스크립트
- `android/` 안드로이드 프로젝트

## 고쳐서 다시 빌드하기
1. `cd game && npm install && pip install fonttools brotli`
2. `bash tools/fonts.sh && python3 tools/build.py . src/main.js ../android/app/src/main/assets/index.html`
3. Android Studio로 `android` 폴더를 열고 실행

Gradle 설정은 넣어 두었지만 이 설정으로 빌드해 본 적은 없습니다. `release/SubjectNil.apk`는 aapt/dx로 만들었습니다.
서명 키는 저장소에 포함하지 않았습니다. 배포용으로 빌드할 때는 각자 키를 만들어 서명하세요.

글꼴: Galmuri, Gowun Batang (SIL OFL 1.1) · three.js (MIT)
