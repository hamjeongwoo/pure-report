# 2차 리포트 엔진 구조

## Report Package 렌더링

Viewer는 단일 템플릿뿐 아니라 템플릿 배열과 `reportPackage` 입력을 지원한다.

- `ReportRenderer.render()`가 입력 형태를 판별한다.
- 렌더링 시작 시 페이지 컨테이너를 한 번만 초기화한다.
- 각 템플릿은 독립 `ReportModel`과 `BindingEngine`으로 렌더링한다.
- 모든 템플릿 렌더링이 끝난 뒤 page number 컴포넌트를 전체 페이지 수 기준으로 갱신한다.

이 방식은 단순하고 기존 Designer/Viewer 구조를 크게 흔들지 않는다. 다중 페이지 편집 UX는 아직 Designer에 넣지 않고, Viewer에서 여러 템플릿을 조합하는 방식으로 먼저 지원한다.

## 목표

2차 고도화에서는 단일 페이지 절대 좌표 렌더링을 유지하면서, 리포트 엔진에 필요한 핵심 구조를 추가한다.

- band 기반 렌더링
- detail band 반복
- row context 바인딩
- parameters / variables
- format pattern
- visible condition

## Band 렌더링

템플릿의 `bands` 배열 순서대로 렌더링한다.

```json
{
  "bands": [
    { "id": "band-title", "type": "title", "height": 90 },
    { "id": "band-page-header", "type": "pageHeader", "height": 70 },
    { "id": "band-detail", "type": "detail", "height": 38, "dataBinding": "${items[]}" },
    { "id": "band-summary", "type": "summary", "height": 90 },
    { "id": "band-page-footer", "type": "pageFooter", "height": 50 }
  ]
}
```

컴포넌트에 `bandId`가 있으면 해당 band 내부에 렌더링된다. 이때 `x`, `y`는 band 내부 기준이다.

## Detail 반복

`detail` band에 `dataBinding`을 지정하면 배열 row 수만큼 반복된다.

```json
{
  "id": "band-detail",
  "type": "detail",
  "height": 38,
  "dataBinding": "${items[]}"
}
```

detail 내부 컴포넌트에서는 현재 row 필드를 바로 참조할 수 있다.

```json
{
  "binding": {
    "expression": "${productName}"
  }
}
```

## Page Break

detail band를 반복 렌더링하다가 현재 y 위치가 page footer 영역을 침범하면 새 페이지를 만든다.

새 페이지에는 page header가 다시 출력되고, 기존 페이지에는 page footer가 출력된다.

현재 구현은 단순 누적 방식이다.

```text
title
pageHeader
detail row...
pageFooter

pageHeader
detail row...
summary
pageFooter
```

## Page Header / Footer 반복

`pageHeader` band는 새 페이지가 만들어질 때마다 상단에 반복된다.

`pageFooter` band는 각 페이지 하단에 반복된다.

`pageNumber` 컴포넌트는 Viewer 렌더링 후 `Page 1 / 2` 형태로 갱신된다.

## Empty Detail Policy

detail band의 배열 데이터가 비어 있을 때 정책을 지정할 수 있다.

```json
{
  "id": "band-detail",
  "type": "detail",
  "dataBinding": "${items[]}",
  "emptyPolicy": "message",
  "emptyMessage": "데이터가 없습니다."
}
```

지원 정책:

- `message`: message band를 출력한다.
- `blank`: 빈 detail band를 출력한다.
- `hide`: detail band를 출력하지 않는다.

## Group Header / Footer

detail band에 `groupBy`를 지정하면 해당 표현식 기준으로 row를 그룹화한다.

```json
{
  "id": "band-detail",
  "type": "detail",
  "dataBinding": "${items[]}",
  "groupBy": "${category}"
}
```

그룹 출력 순서:

```text
groupHeader
detail row
detail row
groupFooter
```

group header/footer 안에서는 다음 값을 사용할 수 있다.

- `${groupKey}`
- `${groupCount}`
- `${groupTotalAmount}`

현재 `groupTotalAmount`는 row의 `amount` 필드를 기준으로 계산한다.

## Variables

지원하는 기본 집계는 `sum`, `count`, `avg`이다.

```json
{
  "variables": {
    "totalAmount": {
      "type": "sum",
      "expression": "${items[].amount}"
    }
  }
}
```

컴포넌트에서는 `${variables.totalAmount}`로 접근한다.

## Format

지원 포맷:

- `number`
- `currency`
- `date`

## Visible Condition

컴포넌트의 `binding.visibleWhen`으로 표시 조건을 줄 수 있다.

```json
{
  "binding": {
    "visibleWhen": "${amount} > 0"
  }
}
```

조건식은 `eval`을 사용하지 않고 단순 비교 연산만 지원한다.

## Parameter 입력 UI

Viewer는 template JSON의 `parameters` 객체를 읽어 자동으로 입력 UI를 만든다.

```json
{
  "parameters": {
    "reportTitle": "Security Evidence Report"
  }
}
```

렌더링 시 입력값이 template parameter에 반영된다.

## Designer Band UX

Designer에서는 다음 band 편집 기능을 제공한다.

- band guide 표시
- band height 입력
- detail band `dataBinding` 입력
- detail band `groupBy` 입력
- detail band `emptyPolicy` 선택
- band 안에 컴포넌트 드롭 시 `bandId` 자동 설정

## 현재 한계

- group header가 페이지 하단에 단독으로 남는 경우를 아직 보정하지 않는다.
- parameter 타입 정의는 아직 없다.
- band 추가 / 삭제 / 순서 변경 UI는 아직 없다.
