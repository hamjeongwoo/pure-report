# Report Template JSON 스키마

## Report Package

정적인 여러 페이지를 구성하거나, 서로 다른 템플릿을 하나의 문서처럼 이어서 출력해야 할 때는 단일 템플릿 대신 `reportPackage` 구조를 사용할 수 있다.

- 기존 단일 템플릿 JSON도 계속 지원한다.
- Viewer 입력이 배열이면 각 항목을 순서대로 렌더링한다.
- Viewer 입력이 `type: "reportPackage"`이면 `templates` 배열을 순서대로 렌더링한다.
- 각 템플릿 항목은 자기 전용 `data`를 가질 수 있다.
- 항목별 `data`가 없으면 package의 `data`, Viewer의 Data JSON 순서로 사용한다.

자세한 내용은 `docs/report-package.md`를 참고한다.

## 기본 형태

```json
{
  "version": "1.0.0",
  "name": "Security Evidence Report",
  "settings": {
    "useBands": true
  },
  "page": {
    "size": "A4",
    "orientation": "portrait",
    "unit": "px",
    "width": 794,
    "height": 1123,
    "margin": {
      "top": 40,
      "right": 40,
      "bottom": 40,
      "left": 40
    }
  },
  "bands": [
    {
      "id": "band-title",
      "type": "title",
      "height": 140
    },
    {
      "id": "band-detail",
      "type": "detail",
      "height": 700
    }
  ],
  "components": [],
  "styles": {},
  "dataSource": {
    "type": "json"
  },
  "parameters": {},
  "variables": {}
}
```

## settings

리포트 전체 동작 옵션을 정의한다.

- `useBands`: band 기반 렌더링 사용 여부. `false`이면 기존 컴포넌트의 `bandId` 값은 삭제하지 않고 Designer와 Viewer에서만 무시한다.

## page

페이지 출력 기준을 정의한다.

- `size`: `A4`, `Letter`
- `orientation`: `portrait`, `landscape`
- `unit`: MVP에서는 `px`
- `width`, `height`: 실제 편집 캔버스 크기
- `margin`: 출력 여백

## bands

리포트 영역을 정의한다. MVP에서는 구조만 유지하고, 컴포넌트는 절대 좌표로 배치한다.

- `title`
- `pageHeader`
- `detail`
- `pageFooter`
- `summary`

향후 `groupHeader`, `groupFooter`를 추가할 수 있다.

2차 구조부터는 컴포넌트가 `bandId`를 가질 수 있다. 이 경우 `x`, `y` 좌표는 페이지 전체 기준이 아니라 band 내부 기준이다.

```json
{
  "id": "band-detail",
  "type": "detail",
  "height": 38,
  "dataBinding": "${items[]}"
}
```

`detail` band에 `dataBinding`을 지정하면 배열 데이터의 각 row마다 detail band가 반복 렌더링된다.

```json
{
  "id": "band-detail",
  "type": "detail",
  "height": 38,
  "dataBinding": "${items[]}",
  "groupBy": "${category}",
  "emptyPolicy": "message",
  "emptyMessage": "데이터가 없습니다."
}
```

지원되는 `emptyPolicy`:

- `message`
- `blank`
- `hide`

`groupBy`를 지정하면 `groupHeader`, `groupFooter` band가 함께 렌더링된다.

## components

모든 컴포넌트는 공통 속성을 가진다.

```json
{
  "id": "cmp-1",
  "type": "text",
  "bandId": "band-title",
  "name": "Title",
  "x": 40,
  "y": 40,
  "width": 300,
  "height": 40,
  "zIndex": 1,
  "style": {
    "fontFamily": "Arial",
    "fontSize": 20,
    "fontWeight": "700",
    "color": "#111111",
    "backgroundColor": "transparent",
    "border": "none",
    "textAlign": "left",
    "verticalAlign": "middle",
    "padding": 4,
    "margin": 0
  },
  "binding": {
    "expression": "",
    "visibleWhen": "",
    "format": ""
  },
  "props": {
    "text": "Report Title"
  }
}
```

## 지원 컴포넌트

### text

고정 텍스트를 출력한다.

```json
{
  "type": "text",
  "props": {
    "text": "Security Evidence Report"
  }
}
```

### dataField

데이터 표현식을 출력한다.

```json
{
  "type": "dataField",
  "binding": {
    "expression": "${customer.name}"
  }
}
```

### rectangle

박스 영역을 출력한다.

```json
{
  "type": "rectangle",
  "style": {
    "backgroundColor": "#f7f7f7",
    "border": "1px solid #999999"
  }
}
```

### table

배열 데이터를 반복 출력한다.

```json
{
  "type": "table",
  "binding": {
    "expression": "${items[]}"
  },
  "props": {
    "columns": [
      { "label": "Product", "field": "productName", "width": 260, "fixed": false },
      { "label": "Qty", "field": "quantity", "width": 90, "fixed": false },
      { "label": "Amount", "field": "amount", "width": 140, "fixed": false }
    ],
    "headerStyle": {
      "backgroundColor": "#eef2f7",
      "color": "#111111",
      "fontWeight": "700"
    },
    "cellStyle": {
      "backgroundColor": "#ffffff",
      "color": "#111111"
    }
  }
}
```

### chart

Chart.js CDN을 사용해서 기본 차트를 출력한다. CDN을 사용할 수 없는 환경에서는 차트 영역에 안내 문구를 표시한다.

```json
{
  "type": "chart",
  "binding": {
    "expression": "${items[]}"
  },
  "props": {
    "chartType": "bar",
    "title": "Amount by Product",
    "labelField": "productName",
    "valueField": "amount",
    "manualLabels": "A,B,C",
    "manualValues": "10,20,30"
  }
}
```

지원하는 기본 `chartType`:

- `bar`
- `line`
- `pie`
- `doughnut`

### line

가로 선을 출력한다.

```json
{
  "type": "line",
  "width": 180,
  "height": 2,
  "style": {
    "backgroundColor": "#111111"
  }
}
```

### image

이미지 URL 또는 base64 이미지를 출력한다.

```json
{
  "type": "image",
  "props": {
    "src": "data:image/png;base64,...",
    "alt": "Image"
  }
}
```

### dateTime

현재 날짜/시간을 출력한다.

```json
{
  "type": "dateTime",
  "props": {
    "pattern": "YYYY-MM-DD"
  }
}
```

### pageNumber

페이지 번호 영역을 출력한다. MVP에서는 고정 텍스트로 시작한다.

```json
{
  "type": "pageNumber",
  "props": {
    "text": "Page 1"
  }
}
```

## dataSource

MVP에서는 JSON만 지원한다.

```json
{
  "type": "json",
  "samplePath": "samples/sample-data.json"
}
```

## expression 문법

- `${customer.name}`: 객체 경로 접근
- `${order.totalAmount}`: 중첩 객체 접근
- `${items[]}`: 배열 접근
- `${items[].productName}`: 배열 필드 목록 접근
- `${productName}`: detail band 반복 중 현재 row의 필드 접근
- `${parameters.reportTitle}`: parameter 접근
- `${variables.totalAmount}`: variable 접근

MVP에서는 `eval` 없이 문자열 path를 분해해서 안전하게 값을 찾는다.

## visible condition

컴포넌트의 `binding.visibleWhen`에 조건식을 지정할 수 있다.

```json
{
  "binding": {
    "expression": "${amount}",
    "visibleWhen": "${amount} > 0",
    "format": "number"
  }
}
```

지원 연산자:

- `==`
- `!=`
- `>`
- `<`
- `>=`
- `<=`

## format pattern

`binding.format`에 기본 포맷을 지정할 수 있다.

- `number`
- `currency`
- `date`

## variables

2차 구조에서는 기본 집계 변수를 지원한다.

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

지원 type:

- `sum`
- `count`
- `avg`

## parameters

parameter는 외부에서 주입하는 값이다.

```json
{
  "parameters": {
    "reportTitle": "Security Evidence Report"
  }
}
```

컴포넌트에서는 `${parameters.reportTitle}`로 접근한다.
