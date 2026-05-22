# Pure Report MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 브라우저에서 바로 실행 가능한 Vanilla JavaScript 기반 리포트 디자이너와 뷰어 MVP를 만든다.

**Architecture:** Designer와 Viewer가 같은 ReportModel JSON을 공유한다. 컴포넌트는 class 기반으로 작성하고, render/serialize/deserialize 규약을 유지한다.

**Tech Stack:** HTML5, CSS3, JavaScript ES6 Module, 외부 라이브러리 없음

---

### Task 1: 정적 구조와 문서

**Files:**
- Create: `docs/architecture.md`
- Create: `docs/template-schema.md`
- Create: `index.html`
- Create: `designer.html`
- Create: `viewer.html`

- [x] **Step 1: 한글 아키텍처 문서 작성**

Designer, Viewer, ReportModel, BindingEngine, ComponentRegistry, CommandManager 역할을 문서화한다.

- [x] **Step 2: HTML 진입점 작성**

`index.html`은 Designer와 Viewer 링크를 제공한다. `designer.html`은 편집 화면, `viewer.html`은 렌더링 화면을 제공한다.

### Task 2: 공유 코어와 컴포넌트

**Files:**
- Create: `js/utils.js`
- Create: `js/core.js`
- Create: `js/components.js`

- [x] **Step 1: 유틸 class 작성**

DOM 생성, ID 생성, 숫자 파싱, 페이지 크기 계산 함수를 제공한다.

- [x] **Step 2: core class 작성**

`ReportModel`, `BindingEngine`, `ComponentRegistry`, `CommandManager`를 작성한다.

- [x] **Step 3: component class 작성**

`BaseComponent`, `TextComponent`, `DataFieldComponent`, `RectangleComponent`, `TableComponent`를 작성한다.

### Task 3: Designer 구현

**Files:**
- Create: `css/base.css`
- Create: `css/designer.css`
- Create: `js/designer.js`

- [x] **Step 1: 편집 레이아웃 작성**

좌측 도구, 중앙 캔버스, 우측 속성 패널을 구성한다.

- [x] **Step 2: 편집 동작 작성**

드래그 앤 드롭 배치, 선택, 이동, 리사이즈, 속성 변경, zoom, import/export를 구현한다.

### Task 4: Viewer 구현

**Files:**
- Create: `css/viewer.css`
- Create: `js/viewer.js`

- [x] **Step 1: 뷰어 레이아웃 작성**

template JSON과 data JSON 입력 영역, 렌더링 페이지, print 버튼을 구성한다.

- [x] **Step 2: 렌더링 작성**

ReportModel과 BindingEngine으로 텍스트, 데이터 필드, 사각형, 테이블을 렌더링한다.

### Task 5: 샘플과 검증

**Files:**
- Create: `samples/sample-template.json`
- Create: `samples/sample-data.json`

- [x] **Step 1: 샘플 템플릿 작성**

Text, Data Field, Rectangle, Table 컴포넌트를 포함한다.

- [x] **Step 2: 샘플 데이터 작성**

customer, order, items 배열을 포함한다.

- [x] **Step 3: 정적 검증**

`designer.html`과 `viewer.html`에서 ES module 경로와 JSON 구조가 맞는지 확인한다.
