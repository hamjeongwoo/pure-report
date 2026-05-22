# Pure Report 아키텍처

## 목표

Pure Report는 HTML5, CSS3, JavaScript ES6 Module만으로 시작하는 웹 리포트 통합 도구이다. 첫 단계는 상용 리포트 엔진 전체를 만드는 것이 아니라, 브라우저에서 바로 실행되는 MVP를 만드는 것이다.

## 대원칙

- simple is best
- 빌드 도구 없이 시작한다.
- Designer와 Viewer는 같은 ReportModel JSON을 사용한다.
- JavaScript는 class 문법 중심으로 작성한다.
- 브라우저에서 HTML 파일을 직접 열어도 동작하도록 ES Module 방식은 사용하지 않는다.
- expression 처리는 `eval`을 사용하지 않고 안전한 path resolver로 처리한다.
- 좌표와 크기는 px 기준으로 시작하되, page 설정에 unit 정보를 둬서 mm 변환을 확장할 수 있게 한다.

## 모듈 구조

```text
report-tool/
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
    sample-template.json
    sample-data.json
  docs/
    architecture.md
    template-schema.md
```

## 주요 모듈

### core.js

공유 핵심 로직을 담당한다. `utils.js`, `core.js`, `components.js`를 순서대로 일반 script로 로드한다.

- `ReportModel`: 템플릿 JSON 생성, 정규화, import/export
- `BindingEngine`: `${customer.name}` 같은 표현식 처리
- `ComponentRegistry`: 컴포넌트 타입 등록과 생성
- `CommandManager`: undo/redo용 command stack

### components.js

리포트 컴포넌트 class를 모아 둔다.

- `BaseComponent`
- `TextComponent`
- `DataFieldComponent`
- `RectangleComponent`
- `TableComponent`

각 컴포넌트는 다음 메서드를 가진다.

- `serialize()`
- `deserialize()`
- `render()`

### designer.js

편집 전용 로직을 담당한다.

- 도구 팔레트
- 페이지 캔버스
- 드래그 앤 드롭 배치
- 선택, 이동, 리사이즈
- 속성 패널
- JSON import/export
- zoom

### viewer.js

읽기 전용 렌더링을 담당한다.

- template JSON 로드
- data JSON 로드
- 바인딩 처리
- table 반복 데이터 렌더링
- print 호출

### utils.js

DOM 생성, ID 생성, 숫자 변환, 페이지 크기 계산 같은 작은 공통 기능만 둔다.

## 데이터 흐름

1. Designer에서 사용자가 컴포넌트를 배치한다.
2. Designer는 모든 변경을 ReportModel에 반영한다.
3. 사용자는 ReportModel을 JSON으로 export한다.
4. Viewer는 template JSON과 data JSON을 로드한다.
5. Viewer는 BindingEngine과 컴포넌트 render 메서드로 화면에 출력한다.

## 확장 방향

- 컴포넌트 타입 추가: Image, Line, Barcode, QR Code, Page Number, Date/Time
- band 확장: page header, group header, detail, group footer, page footer
- 출력 확장: browser print, CSS paged media, PDF export 어댑터
- 데이터 확장: REST API data source, parameter 입력, variable 계산
- 편집 확장: 정렬, z-index 패널, 복사/붙여넣기 고도화, group selection
