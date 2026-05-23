# Pure Report 사용자 가이드

작성일: 2026-05-23

이 문서는 `docs/roadmap-checklist.md`에서 체크된 기능을 기준으로 실제 렌더링을 검증하며 작성했다. 로컬 내장 브라우저는 `127.0.0.1`, `localhost`, `file://` 접근이 차단되어 스크린샷은 headless Chrome으로 생성했다.

## 1. 프로젝트 실행

Pure Report는 빌드 도구 없이 실행되는 순수 HTML/CSS/JavaScript 리포트 도구이다.

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

접속 경로:

- `http://127.0.0.1:4173/index.html`
- `http://127.0.0.1:4173/designer.html`
- `http://127.0.0.1:4173/viewer.html`

첫 화면에서는 Designer와 Viewer로 이동할 수 있다.

![홈 화면](./screenshots/01-home.png)

## 2. Viewer로 샘플 리포트 보기

1. `viewer.html`을 연다.
2. 화면 상단의 `샘플 로드` 버튼은 `samples/sample-package.json`과 `samples/sample-data.json`을 로드한다.
3. 로드 후 자동으로 렌더링되며, 현재 샘플은 표지와 요약으로 구성된 2페이지 패키지다.
4. `parameterPanel`에는 `reportTitle` 입력이 표시된다.

검증 결과:

- `reportPackage` 렌더링 확인
- 2페이지 렌더링 확인
- 패키지 공통 parameter `reportTitle` 입력 UI 확인
- 표지 데이터 `Acme Security`와 요약 테이블 `Evidence Summary` 표시 확인

![Viewer 샘플 패키지](./screenshots/02-viewer-sample-package.png)

## 3. Viewer 확대/축소

1. Viewer 상단의 `+` 버튼을 누르면 미리보기 배율이 증가한다.
2. `-` 버튼을 누르면 배율이 감소한다.
3. 검증 시 `+`를 한 번 눌러 `110%` 표시를 확인했다.

![Viewer 확대](./screenshots/03-viewer-zoom.png)

## 4. Viewer JSON 오류 확인

1. `Template JSON` 입력 영역에 잘못된 JSON을 넣는다.
2. `렌더링` 버튼을 누른다.
3. 하단 상태 메시지에 JSON 파싱 오류가 표시된다.

검증 메시지:

```text
Template JSON 파싱 실패: Expected property name or '}' in JSON at position 2 (line 1 column 3)
```

![Viewer JSON 오류](./screenshots/04-viewer-json-error.png)

## 5. Designer 기본 화면

1. `designer.html`을 연다.
2. 왼쪽에는 컴포넌트 팔레트와 샘플 데이터 필드가 표시된다.
3. 가운데에는 A4 캔버스와 band guide가 표시된다.
4. 오른쪽 속성 패널에는 선택 전 상태에서 band 높이와 detail band 설정이 표시된다.

검증된 band:

- `title 90px`
- `pageHeader 70px`
- `detail 38px`
- `groupHeader 34px`
- `groupFooter 34px`
- `summary 90px`
- `pageFooter 50px`

![Designer 기본 화면](./screenshots/05-designer-initial.png)

## 6. 컴포넌트 선택과 속성 편집

1. 캔버스의 제목 컴포넌트를 클릭한다.
2. 선택된 컴포넌트에 파란 outline이 표시된다.
3. 오른쪽 속성 패널에서 ID, 이름, band, 위치, 크기, z-index, 폰트, 색상, 정렬, padding, text를 편집할 수 있다.

![Text 컴포넌트 선택](./screenshots/06-designer-selected-text.png)

## 7. 복사, 붙여넣기, 되돌리기

1. 컴포넌트를 선택한다.
2. `Ctrl + C`로 복사한다.
3. `Ctrl + V`로 붙여넣는다.
4. 새 컴포넌트가 20px offset되어 추가된다.
5. `Ctrl + Z`로 붙여넣기를 되돌릴 수 있다.

검증 결과:

- 붙여넣기 후 컴포넌트 수: 13개에서 14개
- undo 후 컴포넌트 수: 13개

![붙여넣기 후](./screenshots/07-designer-copy-paste.png)

![되돌리기 후](./screenshots/08-designer-undo.png)

## 8. 다중 선택과 공통 속성 편집

1. `Ctrl`을 누른 상태로 여러 컴포넌트를 클릭한다.
2. 속성 패널이 다중 선택 모드로 바뀐다.
3. 공통 속성은 한 번에 적용할 수 있고, 서로 다른 값은 `mixed`로 표시된다.

검증 결과:

- 2개 컴포넌트 다중 선택 확인
- band, 위치, 크기, z-index, 폰트, 색상, 정렬, padding 공통 편집 UI 확인

![다중 선택](./screenshots/09-designer-multi-select.png)

## 9. 속성 패널 접기

1. 상단 `속성 패널` 버튼을 누른다.
2. 오른쪽 속성 패널이 접힌다.
3. 다시 누르면 펼쳐진다.

![속성 패널 접기](./screenshots/10-designer-property-collapsed.png)

## 10. Designer Preview

1. Designer 상단 `Preview` 버튼을 누른다.
2. 현재 템플릿과 샘플 데이터가 Viewer popup으로 전달된다.
3. preview 기본 상태에서는 Viewer 상단 옵션 영역이 숨겨진다.
4. 하단 `옵션 보기` 버튼으로 옵션 영역을 다시 표시할 수 있다.

검증 결과:

- Preview URL: `viewer.html?preview=1&popup=1&controls=0`
- 기본 상태: 옵션 숨김
- popup 내 페이지 수: 2
- `옵션 보기` 토글 표시 확인

![Preview 기본 상태](./screenshots/11-designer-preview-popup.png)

![Preview 옵션 표시](./screenshots/12-preview-controls-visible.png)

## 11. 주요 파일 구조

```text
pure-report/
  index.html
  designer.html
  viewer.html
  css/
    base.css
    designer.css
    viewer.css
  js/
    utils.js
    core.js
    components.js
    designer.js
    viewer.js
  samples/
    sample-data.json
    sample-template.json
    sample-simple-template.json
    sample-package.json
  docs/
    architecture.md
    browser-run.md
    engine-structure.md
    report-package.md
    roadmap-checklist.md
    template-schema.md
    user-guide.md
    implementation-issues.md
```

## 12. 스크린샷 재생성

이번 가이드의 스크린샷은 다음 스크립트로 재생성할 수 있다. 이 PC에서는 bundled Playwright가 `playwright-core`를 pnpm 내부 경로에서 참조하므로 `NODE_PATH`를 지정했다.

```powershell
$env:NODE_PATH='C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\.pnpm\playwright-core@1.60.0\node_modules'
& 'C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tools\capture-guide-screenshots.cjs
```

스크립트는 내부 정적 서버를 `127.0.0.1:4187`에 잠시 띄우고, 설치된 Chrome을 headless 모드로 사용한다.
