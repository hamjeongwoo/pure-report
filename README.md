# Pure Report

Pure Report는 HTML5, CSS3, Vanilla JavaScript 기반의 웹 리포트 Designer/Viewer MVP이다. JasperReports, UbiReport 같은 리포트 통합 도구의 핵심 개념을 브라우저에서 바로 실행 가능한 단순한 구조로 구현하는 것을 목표로 한다.

이 프로젝트는 처음 설계부터 코드 작성, 샘플 작성, 문서 정리까지 전체 과정을 AI가 생성하고 보강한 프로젝트이다. 사용자의 요구사항과 피드백을 바탕으로 기능을 단계적으로 확장했다.

## 주요 특징

- 빌드 도구 없이 실행 가능한 순수 HTML/CSS/JavaScript 구조
- ES Module 없이 일반 `<script>` 방식으로 브라우저 직접 실행 가능
- Designer와 Viewer가 같은 ReportModel 구조 공유
- WYSIWYG 방식 리포트 Designer
- JSON 기반 리포트 템플릿 저장/불러오기
- JSON 데이터 바인딩
- Report Viewer 렌더링
- Report Package 기반 정적 다중 페이지 렌더링
- Band 기반 반복 리포트 렌더링
- Preview popup 지원
- Chart.js CDN 기반 Chart 컴포넌트 지원

## 실행 방법

브라우저에서 HTML 파일을 직접 열어도 기본 동작은 가능하다. 다만 `fetch()`로 샘플 JSON을 읽는 기능은 브라우저 보안 정책 때문에 로컬 서버 실행을 권장한다.

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

접속 경로:

- `http://127.0.0.1:4173/index.html`
- `http://127.0.0.1:4173/designer.html`
- `http://127.0.0.1:4173/viewer.html`

Python이 없다면 VS Code Live Server 같은 정적 서버를 사용해도 된다.

## 화면 구성

### Designer

`designer.html`은 리포트 양식을 편집하는 화면이다.

지원 기능:

- 컴포넌트 드래그 앤 드롭
- 선택, 이동, 리사이즈
- `Ctrl + Z`, `Ctrl + Y`
- `Ctrl + 클릭` 다중 선택
- 공통 속성 일괄 편집
- JSON Export / Import
- Preview popup
- Band 사용 on/off
- 샘플 리포트 선택

지원 컴포넌트:

- Text
- Data Field
- Rectangle
- Table
- Chart
- Line
- Image
- Date / Time
- Page Number

### Viewer

`viewer.html`은 템플릿 JSON과 데이터 JSON을 받아 리포트를 렌더링한다.

지원 기능:

- 단일 템플릿 렌더링
- 템플릿 배열 렌더링
- `reportPackage` 렌더링
- 데이터 바인딩
- Band detail 반복 출력
- page header/footer 반복 출력
- group header/footer 구조
- variables 계산
- 브라우저 인쇄
- Preview 모드에서 옵션 영역 기본 숨김

## 프로젝트 구조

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

## 핵심 JSON 구조

리포트 템플릿은 JSON으로 저장된다.

```json
{
  "version": "1.0.0",
  "name": "Security Evidence Report",
  "settings": {
    "useBands": true
  },
  "page": {},
  "bands": [],
  "components": [],
  "parameters": {},
  "variables": {}
}
```

### settings.useBands

`settings.useBands`는 Band 기반 렌더링 사용 여부를 제어한다.

- `true`: `bandId`를 기준으로 Band 렌더링
- `false`: 기존 `bandId` 값은 삭제하지 않고 Viewer/Designer에서만 무시

## 데이터 바인딩

컴포넌트는 `${...}` 표현식으로 데이터에 접근한다.

```text
${customer.name}
${order.reportNo}
${items[]}
${items[].amount}
${variables.totalAmount}
${parameters.reportTitle}
```

`eval`은 사용하지 않고 안전한 path resolver 방식으로 값을 찾는다.

## Variables

`variables`는 렌더링 전에 계산되는 값이다.

```json
{
  "variables": {
    "totalAmount": {
      "type": "sum",
      "expression": "${items[].amount}"
    },
    "itemCount": {
      "type": "count",
      "expression": "${items[]}"
    }
  }
}
```

컴포넌트에서는 다음처럼 사용한다.

```text
${variables.totalAmount}
${variables.itemCount}
```

지원 계산 타입:

- `sum`
- `count`
- `avg`

자세한 내용은 [docs/user-guide.md](docs/user-guide.md)를 참고한다.

## Chart 컴포넌트

Chart 컴포넌트는 Chart.js CDN을 사용한다.

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
```

네트워크가 차단된 환경에서는 Chart.js가 로드되지 않을 수 있다. 이 경우 차트 영역에 안내 문구가 표시된다.

## 현재 한계

- 상용 리포트 엔진 수준의 완성도는 목표가 아니다.
- PDF Export는 아직 직접 구현하지 않았다.
- Designer의 다중 페이지 편집 UX는 아직 제한적이다.
- Chart.js는 CDN 의존성이 있다.
- 템플릿 validation은 아직 기본 수준이다.

## 주요 문서

- [사용자 가이드](docs/user-guide.md)
- [아키텍처](docs/architecture.md)
- [템플릿 스키마](docs/template-schema.md)
- [엔진 구조](docs/engine-structure.md)
- [Report Package](docs/report-package.md)
- [로드맵 체크리스트](docs/roadmap-checklist.md)

## 개발 원칙

- Simple is best
- Vanilla JavaScript 우선
- JavaScript 모듈 단위는 class 문법 사용
- Designer 전용 로직과 Viewer 렌더링 로직 분리
- ReportModel은 Designer와 Viewer가 공유
- 컴포넌트는 확장 가능한 구조로 유지
