# Pure Report 검증 이슈 및 미완성 항목

작성일: 2026-05-23

이 문서는 사용자 가이드 작성 중 확인한 환경 이슈, 구현 한계, 체크리스트상 미완성 항목을 분리해서 기록한다.

## 검증 환경 이슈

### 1. Codex 내장 브라우저 로컬 URL 차단

내장 브라우저로 아래 URL 접근을 시도했으나 차단되었다.

- `http://127.0.0.1:4173/index.html`: `net::ERR_BLOCKED_BY_CLIENT`
- `http://localhost:4173/index.html`: `net::ERR_BLOCKED_BY_CLIENT`
- `file:///.../index.html`: Browser Use URL policy 차단
- `http://0.0.0.0:4173`, `http://[::1]:4173`: URL policy 차단

따라서 이번 스크린샷은 내장 브라우저가 아니라 headless Chrome으로 생성했다. 프로젝트 자체 렌더링은 headless Chrome에서 정상 확인했다.

### 2. Playwright 기본 브라우저 미설치

bundled Node에는 `playwright` 패키지가 있지만 Playwright 전용 Chromium 바이너리는 없었다.

```text
Executable doesn't exist at ... chromium_headless_shell...
```

대신 로컬에 설치된 Chrome을 `executablePath`로 지정해 캡처했다.

### 3. `playwright-core` 해석 경로 필요

bundled `playwright`는 `playwright-core`를 기본 module path에서 찾지 못했다. 스크린샷 스크립트 실행 시 `NODE_PATH`에 bundled `node_modules`와 pnpm 내부 `playwright-core` 경로를 같이 지정해야 한다.

## 검증 중 확인한 구현 이슈

### 1. favicon 404

headless 검증 중 다음 콘솔 오류가 1건 기록되었다.

```text
Failed to load resource: the server responded with a status of 404 (Not Found)
```

현재 앱에 favicon이 없어서 브라우저가 `/favicon.ico`를 요청하며 발생한 것으로 보인다. 기능 동작에는 영향이 없지만, 운영 품질 관점에서는 favicon 파일을 추가하거나 요청을 명시적으로 처리하는 편이 좋다.

### 2. 패키지 샘플의 페이지 번호 컴포넌트는 두 번째 페이지에만 있음

`samples/sample-package.json` 렌더링 결과 전체 페이지 수는 2페이지로 확인되었고, 페이지 번호 컴포넌트는 `Page 2 / 2`로 갱신되었다. 다만 표지 페이지에는 pageNumber 컴포넌트가 없어서 `Page 1 / 2`가 화면에 표시되지는 않는다.

체크리스트의 “전체 페이지 번호 재계산” 기능은 동작하지만, 페이지 번호를 모든 페이지에 보이게 하려면 각 템플릿에 pageNumber 컴포넌트를 배치해야 한다.

### 3. 문서 메모와 실제 구현 상태 불일치

`docs/roadmap-checklist.md`의 데이터 기능 메모에는 “Viewer 화면에서 parameter 값을 입력하는 UI는 아직 없다”라고 되어 있지만, 현재 `viewer.js`에는 `parameterPanel` 자동 생성 로직이 있고 실제로 `reportTitle` 입력 UI가 표시된다.

문서 메모를 최신 구현 상태에 맞게 정리할 필요가 있다.

### 4. Designer Preview는 popup 허용이 필요할 수 있음

검증 환경의 headless Chrome에서는 popup이 정상 열렸다. 일반 브라우저에서 popup 차단 정책이 강하면 `Preview` 버튼이 새 창을 열지 못할 수 있다. 배포 환경에서는 같은 탭 preview 모드나 iframe preview도 후보로 검토할 만하다.

## 체크리스트상 미완성 항목

아래 항목은 `docs/roadmap-checklist.md`에 아직 체크되지 않은 항목이다.

### 1차 고도화

- 다중 선택 전 단계로 단일 선택 안정화
- 빈 데이터 처리 방식 통일
- print 전용 CSS 정리
- A4 출력 크기 검증

### 2차 후속 개선

- group header가 페이지 하단에 단독으로 남지 않도록 keep-with-next 처리
- group footer가 다음 페이지로 밀릴 때 group context 유지 검증 강화
- page footer에서 사용자 정의 page number format 지원
- parameter 타입 정의 지원: `text`, `number`, `date`, `select`
- Designer에서 band 높이를 마우스로 드래그 조절
- Designer에서 band 추가 / 삭제 / 순서 변경 UI

### 컴포넌트 확장

- Barcode 영역 컴포넌트 추가
- QR Code 영역 컴포넌트 추가
- 컴포넌트 plugin 등록 규칙 문서화

### 편집 고도화

- 정렬 기능: left / center / right / top / middle / bottom
- 같은 크기로 맞추기
- 간격 동일하게 배치
- group selection
- 컴포넌트 잠금 / 잠금 해제
- z-index 패널

### 3차 고도화

- browser print 품질 개선
- CSS paged media 적용
- page break 제어
- 반복 table의 페이지 분할
- header / footer 반복 출력
- PDF export 어댑터 인터페이스 설계
- 클라이언트 PDF export 후보 검토
- 서버 PDF export 후보 검토
- 인쇄 미리보기 전용 viewer 모드
- REST API data source 구조 추가
- data source 테스트 호출 UI
- request header 설정
- parameter를 API query/body에 매핑
- 여러 data source 지원
- master-detail data source 구조 검토
- template version migration 구조
- template validation 추가
- component schema validation 추가
- template 저장소 연동 인터페이스
- template 목록 / 열기 / 저장 UI
- template import/export 파일 다운로드
- ruler 눈금 숫자 표시
- guide line 표시
- 컴포넌트 드래그 중 가이드 표시
- 레이어 패널
- 스타일 재사용 기능
- 공통 style preset
- 단축키 도움말
- 렌더링 성능 측정
- 대용량 데이터 렌더링 최적화
- 페이지 가상화 검토
- 렌더링 오류 추적 구조
- viewer embed API 설계
- 외부 시스템에서 template/data를 주입하는 API 설계

## 검증 산출물

- 스크린샷: `docs/screenshots/*.png`
- 검증 결과 JSON: `docs/screenshots/qa-results.json`
- 재생성 스크립트: `tools/capture-guide-screenshots.cjs`
- band 가이드 추가 스크린샷 스크립트: `tools/capture-band-guide-screenshots.cjs`
