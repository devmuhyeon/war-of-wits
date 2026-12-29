# 삼국지 :: 군략쟁패

**Three Kingdoms: War of Wits** — 생산하고, 편성하고, 군략으로 승부하는 모바일 세로형 전략 게임.

## 실행

루트의 `index.html`을 웹 브라우저에서 실행하거나 로컬 정적 서버로 실행합니다.

```sh
python -m http.server 8000
```

## 구성

- `index.html`: 게임 화면
- `play.js`: 전투, 로비 및 UI
- `progression.js`: 등급, 스토리, 소환, 조합
- `data.js`: 병종·장수·스킬
- `art.js`, `artplus.js`, `assetdata.js`: 그래픽 렌더링과 에셋 매핑
- `assets/`: 장수·병종·스킬 이미지
- `fonts/`: Pretendard Variable 및 SIL OFL 1.1 라이선스
- `style.css`, `jquery.min.js`: UI 스타일 및 jQuery

## v0.83

4세력 스토리, 엔트, 장수 뽑기, 도감, 불후 조합, 튜토리얼, 전장 풍향 및 계절, 최소 사거리 등을 구현한 테스트 버전입니다. 계정·실시간 PvP·랭킹전 서버는 미연동이며 플레이 기록은 브라우저에 저장됩니다.
