# 삼국지 :: 군략쟁패

**Three Kingdoms: War of Wits** — 생산하고, 편성하고, 군략으로 승부하는 모바일 세로형 전략 게임.

## 실행

```sh
python -m http.server 8000
```

브라우저로 http://localhost:8000/ 에 접속합니다.

## 프로젝트 구조

| 경로 | 역할 |
| --- | --- |
| index.html | 게임 진입점, 화면 마크업 |
| main/login/ | 로그인 화면, 게스트 세션, 프로필·환경 설정 |
| main/js/ | 전투·UI 제어 및 Canvas 그래픽 렌더링 |
| main/css/ | 공통, 전투, 장수 상세 및 반응형 스타일 |
| story/js/ | 세력별 캠페인 스토리, 장·스테이지 선택 화면 및 데이터 |
| story/css/ | 로비·캠페인·스테이지 선택 스타일 |
| system/js/ | 성장·등급·소환·조합·로컬 저장 |
| data/ | 병종·장수·DB 통합 및 이미지 경로 데이터 |
| image/character/portraits/ | 장수 초상화 |
| image/character/sprites/ | 장수 전투 스프라이트 |
| image/unit/ | 일반 병종 이미지 |
| image/skill/ | 스킬 아이콘 |
| image/background/ | 배경 이미지 추가용 (현재 Canvas 렌더링) |
| font/ | Pretendard Variable 및 SIL OFL 1.1 라이선스 |
| vendor/jquery/ | jQuery 라이브러리 |
| design/ | 항목별 Markdown 기획서 (00~85, 기존 버전 변경 이력 포함) |

## v0.83

연의 순차 스토리(100장 × 20스테이지, 세력·병종·장수 단계별 제한, 적군 병종 미리보기), 5초 준비 및 8초 간격 자동 웨이브, 엔트리, 장수 뽑기, 도감, 불후 조합, 튜토리얼, 전장 풍향 및 계절, 최소 사거리 등을 구현한 테스트 버전입니다. 게스트 로그인, 로비 프로필, 설정 및 스토리 성장에 따른 전장 규모 확장을 구현했습니다. Google 계정 인증·실시간 PvP·랭킹전 서버는 미연동이며 플레이 기록은 브라우저에 저장됩니다.

기획서는 [목차](design/00_기획서_목차.md)를 참고하세요. 역사적 설계 이력도 포함되어 있으므로 충돌하는 규칙은 최신 확정 문서를 우선합니다.
