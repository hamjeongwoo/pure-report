# Report Package 구조

정적인 2페이지 이상 문서나 여러 리포트 섹션을 하나의 Viewer에서 이어서 출력하기 위한 구조이다.

## 목적

- 단일 템플릿 JSON은 기존처럼 계속 지원한다.
- 템플릿 JSON 안에 `data`를 넣을 수 있게 한다.
- Viewer가 템플릿 배열 또는 `reportPackage.templates` 배열을 받아 순서대로 렌더링한다.
- 전체 렌더링이 끝난 뒤 페이지 번호를 전체 문서 기준으로 다시 계산한다.

## 지원 입력 형태

### 1. 기존 단일 템플릿

```json
{
  "version": "1.0.0",
  "name": "Single Report",
  "page": {},
  "bands": [],
  "components": []
}
```

이 경우 데이터는 Viewer의 Data JSON을 사용한다. 템플릿 안에 `data`가 있으면 템플릿의 `data`를 우선 사용한다.

### 2. 템플릿 배열

```json
[
  {
    "name": "Page 1",
    "data": {},
    "page": {},
    "components": []
  },
  {
    "name": "Page 2",
    "data": {},
    "page": {},
    "components": []
  }
]
```

배열의 각 항목을 독립 템플릿으로 보고 순서대로 렌더링한다.

### 3. Report Package

```json
{
  "version": "1.0.0",
  "type": "reportPackage",
  "name": "Two Page Report",
  "parameters": {
    "reportTitle": "Security Evidence Report"
  },
  "templates": [
    {
      "id": "cover",
      "name": "Cover",
      "data": {},
      "template": {
        "version": "1.0.0",
        "name": "Cover Page",
        "page": {},
        "bands": [],
        "components": []
      }
    },
    {
      "id": "summary",
      "name": "Summary",
      "data": {},
      "template": {
        "version": "1.0.0",
        "name": "Summary Page",
        "page": {},
        "bands": [],
        "components": []
      }
    }
  ]
}
```

## 데이터 우선순위

각 템플릿 렌더링 시 데이터는 아래 순서로 선택한다.

1. `templates[].data`
2. `templates[].template.data`
3. `reportPackage.data`
4. Viewer의 Data JSON
5. 빈 객체 `{}`

## 파라미터 우선순위

파라미터는 아래 순서로 병합한다. 뒤에 있는 값이 앞의 값을 덮어쓴다.

1. `reportPackage.parameters`
2. `templates[].template.parameters`
3. `templates[].parameters`

## 현재 한계

- Designer에서 물리적인 다중 페이지를 직접 편집하는 UX는 아직 없다.
- 각 템플릿은 독립 문서처럼 렌더링된다.
- 템플릿 사이에서 band 흐름을 이어 붙이는 기능은 없다.
- 패키지 내부 템플릿을 Designer에서 탭으로 편집하는 기능은 향후 작업으로 둔다.

## 샘플

`samples/sample-package.json`은 표지 페이지와 요약 페이지를 가진 2페이지 패키지 예시이다. Viewer의 `샘플 로드` 버튼은 이 파일을 우선 로드한다.
