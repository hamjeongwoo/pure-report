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

## 11. Band 이해하기

Band는 리포트 페이지를 역할별 세로 영역으로 나누는 구조다. 컴포넌트가 페이지 전체 좌표에 직접 놓이는 방식도 지원하지만, 현재 샘플 템플릿은 대부분 `bandId`를 사용해 각 컴포넌트를 특정 band 안에 배치한다.

Band 기반 템플릿에서는 컴포넌트의 `x`, `y`가 페이지 전체 기준이 아니라 band 내부 기준이다. 예를 들어 `band-detail` 안에 있는 컴포넌트의 `y: 0`은 페이지 최상단이 아니라 detail band의 시작 위치를 의미한다.

현재 샘플에서 사용하는 band는 다음과 같다.

| Band type | 샘플 ID | 역할 |
|---|---|---|
| `title` | `band-title` | 리포트 제목, 고객명처럼 문서 시작부에 한 번 표시되는 영역 |
| `pageHeader` | `band-page-header` | 반복 페이지의 상단 헤더 영역 |
| `detail` | `band-detail` | `items[]` 같은 배열 데이터를 row 단위로 반복 출력하는 영역 |
| `groupHeader` | `band-group-header` | detail row를 그룹으로 묶을 때 각 그룹 시작 전에 표시되는 영역 |
| `groupFooter` | `band-group-footer` | 각 그룹 마지막에 그룹 합계나 요약을 표시하는 영역 |
| `summary` | `band-summary` | 전체 합계처럼 detail 반복이 끝난 뒤 표시되는 영역 |
| `pageFooter` | `band-page-footer` | 페이지 하단에 반복 출력되는 footer 영역 |

Designer에서는 캔버스 위에 파란 band guide가 표시된다. 각 guide의 라벨에는 band type과 height가 같이 나온다.

![Band guide 전체](./screenshots/13-band-guides-overview.png)

detail, group header, group footer는 반복 데이터 구조에서 가장 자주 함께 쓰인다. 현재 샘플은 `items[]`를 `category` 기준으로 묶고, 각 그룹마다 header와 footer를 출력한다.

![Detail과 group band guide](./screenshots/14-band-detail-group-guides.png)

## 12. Band 설정 편집하기

컴포넌트를 선택하지 않은 상태에서 오른쪽 속성 패널을 보면 `Band 높이` 편집 영역이 표시된다.

1. 캔버스의 빈 공간을 클릭해 선택을 해제한다.
2. 오른쪽 속성 패널의 `Band 높이` 영역을 확인한다.
3. 각 band의 height 값을 변경하면 guide와 컴포넌트 배치 기준이 갱신된다.
4. `detail` band는 추가로 `Detail data`, `Group by`, `Empty policy`를 편집할 수 있다.

detail band 주요 설정:

- `Detail data`: 반복할 배열 표현식이다. 샘플 값은 `${items[]}`이다.
- `Group by`: row를 그룹으로 묶을 기준 표현식이다. 샘플 값은 `${category}`이다.
- `Empty policy`: detail 배열이 비었을 때의 처리 방식이다.
- `message`: 빈 데이터 메시지를 출력한다.
- `blank`: 빈 detail band를 출력한다.
- `hide`: detail band 자체를 숨긴다.

![Band 설정 패널](./screenshots/16-band-editor-settings.png)

## 13. 컴포넌트를 Band에 배치하기

컴포넌트의 속성 패널에는 `Band` 선택값이 있다. 이 값이 비어 있으면 컴포넌트는 legacy 방식으로 페이지 전체 좌표에 놓이고, 값이 있으면 해당 band 내부에 배치된다.

1. 캔버스에서 컴포넌트를 선택한다.
2. 오른쪽 속성 패널의 `Band` select box를 확인한다.
3. `band-detail`, `band-page-header` 같은 band ID를 선택한다.
4. `X`, `Y`는 선택한 band 내부 기준 좌표로 입력한다.
5. Data Field 컴포넌트는 `Data Binding`에 row context 표현식을 입력할 수 있다.

예를 들어 `cmp-detail-product`는 `band-detail`에 배치되어 있고, `Data Binding`은 `${productName}`이다. Viewer가 detail band를 반복 렌더링할 때 현재 row의 `productName` 값을 출력한다.

![Band 컴포넌트 속성](./screenshots/15-band-component-property.png)

## 14. Band 기반 Viewer 출력 흐름

Viewer는 band 기반 템플릿을 렌더링할 때 다음 순서로 처리한다.

1. `title` band를 한 번 출력한다.
2. `pageHeader` band를 출력한다.
3. `detail` band의 `dataBinding`으로 배열 데이터를 가져온다.
4. `groupBy`가 있으면 같은 group key를 가진 row를 묶는다.
5. 각 그룹마다 `groupHeader`, 여러 detail row, `groupFooter` 순서로 출력한다.
6. detail 반복이 끝나면 `summary` band를 출력한다.
7. 각 페이지 하단에 `pageFooter` band를 출력한다.
8. 렌더링이 끝난 뒤 page number 컴포넌트를 전체 페이지 기준으로 다시 계산한다.

샘플 출력의 상단에서는 title, page header, group header, detail row가 이어서 표시된다.

![Viewer band 출력 상단](./screenshots/17-viewer-band-render-top.png)

아래쪽으로 내려가면 group footer, 다음 그룹, summary, page footer가 순서대로 이어진다. 데이터가 많아서 footer 영역을 침범하면 Viewer는 새 페이지를 만들고 page header/footer를 반복한다.

![Viewer band 출력 요약](./screenshots/18-viewer-band-render-summary.png)

## 15. Band JSON 예시

기본 band 구조는 템플릿의 `bands` 배열에 정의된다.

```json
{
  "bands": [
    { "id": "band-title", "type": "title", "height": 90 },
    { "id": "band-page-header", "type": "pageHeader", "height": 70 },
    {
      "id": "band-detail",
      "type": "detail",
      "height": 38,
      "dataBinding": "${items[]}",
      "groupBy": "${category}",
      "emptyPolicy": "message",
      "emptyMessage": "표시할 증적 데이터가 없습니다."
    },
    { "id": "band-group-header", "type": "groupHeader", "height": 34 },
    { "id": "band-group-footer", "type": "groupFooter", "height": 34 },
    { "id": "band-summary", "type": "summary", "height": 90 },
    { "id": "band-page-footer", "type": "pageFooter", "height": 50 }
  ]
}
```

컴포넌트가 band에 속하려면 `bandId`를 가진다.

```json
{
  "id": "cmp-detail-product",
  "type": "dataField",
  "bandId": "band-detail",
  "x": 10,
  "y": 0,
  "width": 330,
  "height": 38,
  "binding": {
    "expression": "${productName}"
  }
}
```

group header/footer에서는 Viewer가 만든 group context 값을 사용할 수 있다.

```json
{
  "props": {
    "text": "Category: ${groupKey}"
  }
}
```

지원되는 group context:

- `${groupKey}`
- `${groupCount}`
- `${groupTotalAmount}`

## 16. Band 사용 팁

- 고정 제목은 `title` band에 둔다.
- 컬럼 헤더처럼 페이지가 바뀌어도 반복되어야 하는 항목은 `pageHeader` band에 둔다.
- 배열 row는 `detail` band에 둔다.
- 그룹명은 `groupHeader`, 그룹 소계는 `groupFooter`에 둔다.
- 전체 합계는 `summary` band에 둔다.
- 페이지 번호는 `pageFooter` band에 둔다.
- detail row 안에서는 `${items[].productName}` 대신 `${productName}`처럼 현재 row 필드를 바로 참조한다.
- 페이지 번호를 모든 페이지에 표시하려면 각 템플릿의 footer 영역에 `pageNumber` 컴포넌트를 배치해야 한다.

## 17. 주요 파일 구조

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

## 18. 스크린샷 재생성

이번 가이드의 스크린샷은 다음 스크립트로 재생성할 수 있다. 이 PC에서는 bundled Playwright가 `playwright-core`를 pnpm 내부 경로에서 참조하므로 `NODE_PATH`를 지정했다.

```powershell
$env:NODE_PATH='C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\.pnpm\playwright-core@1.60.0\node_modules'
& 'C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tools\capture-guide-screenshots.cjs
& 'C:\Users\thinkbookg2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tools\capture-band-guide-screenshots.cjs
```

스크립트는 내부 정적 서버를 `127.0.0.1:4187`에 잠시 띄우고, 설치된 Chrome을 headless 모드로 사용한다.

## 19. Variables 사용하기

`variables`는 리포트 렌더링 전에 데이터 JSON을 기준으로 계산되는 값이다. 데이터 JSON에 직접 들어 있는 값은 아니며, 템플릿 JSON의 `variables` 정의를 보고 `BindingEngine`이 계산한 뒤 `${variables.이름}` 형태로 사용할 수 있다.

대표적인 사용 목적은 다음과 같다.

- 전체 금액 합계 표시
- 전체 row 개수 표시
- 평균 금액 표시
- summary band에 전체 요약값 출력
- title이나 footer 영역에 계산된 지표 출력

### 19.1 기본 구조

템플릿 JSON에 `variables` 객체를 추가한다.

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
    },
    "averageAmount": {
      "type": "avg",
      "expression": "${items[].amount}"
    }
  }
}
```

위 설정은 다음 의미를 가진다.

| 이름 | 계산 방식 | 설명 |
|---|---|---|
| `totalAmount` | `sum` | `items[].amount` 값을 모두 더한다. |
| `itemCount` | `count` | `items[]` 배열의 row 개수를 센다. |
| `averageAmount` | `avg` | `items[].amount` 값의 평균을 계산한다. |

### 19.2 컴포넌트에서 바인딩하기

계산된 variable은 Data Field 컴포넌트에서 일반 데이터 필드처럼 사용할 수 있다.

```json
{
  "type": "dataField",
  "binding": {
    "expression": "${variables.totalAmount}",
    "format": "number"
  }
}
```

Text 컴포넌트 안에서도 사용할 수 있다.

```json
{
  "type": "text",
  "props": {
    "text": "총 ${variables.itemCount}건 / 합계 ${variables.totalAmount}"
  }
}
```

### 19.3 계산 흐름

Viewer와 Designer는 렌더링 전에 variables를 계산한다.

```text
data JSON
  items[].amount
        ↓
template.variables.totalAmount 정의
        ↓
BindingEngine.calculateVariables()
        ↓
bindingEngine.variables.totalAmount
        ↓
${variables.totalAmount} 출력
```

내부적으로는 다음과 같은 컨텍스트가 만들어진다.

```js
{
  ...data,
  ...rowData,
  parameters: this.parameters,
  variables: this.variables
}
```

그래서 `${customer.name}`처럼 일반 데이터에 접근할 수 있고, `${variables.totalAmount}`처럼 계산된 값에도 접근할 수 있다.

### 19.4 지원하는 계산 타입

현재 지원하는 `type`은 다음과 같다.

- `sum`: 배열 값의 합계
- `count`: 배열 값의 개수
- `avg`: 배열 숫자 값의 평균

### 19.5 Band와 함께 사용하기

`variables`는 특히 `summary` band에서 유용하다.

- `detail` band: `${productName}`, `${amount}`처럼 현재 row 값을 출력
- `summary` band: `${variables.totalAmount}`, `${variables.itemCount}`처럼 전체 계산값 출력
- `pageFooter` band: 페이지 번호나 고정 문구 출력

예시:

```json
{
  "id": "cmp-summary-total",
  "type": "dataField",
  "bandId": "band-summary",
  "binding": {
    "expression": "${variables.totalAmount}",
    "format": "number"
  }
}
```

### 19.6 주의사항

- `variables`는 원본 data JSON을 수정하지 않는다.
- `variables` 이름은 `${variables.totalAmount}`처럼 반드시 `variables.` 접두어로 접근한다.
- `sum`, `avg`는 숫자로 변환 가능한 값을 기준으로 계산한다.
- 값이 없거나 숫자로 변환할 수 없으면 `0`으로 계산될 수 있다.
- detail row 안에서는 row 값이 우선 병합되지만, variables는 항상 `variables` 객체 아래에 있으므로 이름 충돌을 피할 수 있다.
