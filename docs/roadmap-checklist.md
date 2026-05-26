# Pure Report 고도화 체크리스트

최근 갱신일: 2026-05-22

## 이번 변경: Report Package / 정적 다중 페이지

- [x] Viewer가 기존 단일 템플릿 JSON을 계속 렌더링
- [x] Viewer가 템플릿 배열 JSON을 순서대로 렌더링
- [x] Viewer가 `type: "reportPackage"`와 `templates` 배열을 렌더링
- [x] 템플릿 항목별 내장 `data` 지원
- [x] package 공통 parameter와 템플릿별 parameter 병합
- [x] 여러 템플릿을 렌더링한 뒤 전체 페이지 번호 재계산
- [x] 2페이지 패키지 샘플 `samples/sample-package.json` 추가
- [x] Report Package 설명 문서 `docs/report-package.md` 추가

## 이번 변경: Designer 사용성 개선

- [x] `Ctrl + Z` 되돌리기 단축키 추가
- [x] `Ctrl + Y` 앞으로 되돌리기 단축키 추가
- [x] `Ctrl + 컴포넌트 선택` 다중 선택 추가
- [x] 다중 선택 상태에서 공통 속성 일괄 적용 추가
- [x] Viewer popup preview 기능 추가
- [x] Designer Preview 버튼 추가
- [x] Designer Preview 버튼과 Viewer popup preview 연결
- [x] Preview popup에서 Viewer 상단 옵션 영역 기본 숨김 처리
- [x] Preview popup 옵션 보기/숨기기 토글 추가
- [x] Preview popup 기본 상태에서 샘플 로드/렌더링/줌/인쇄 버튼 숨김 처리
- [x] 템플릿 `settings.useBands` 옵션 추가
- [x] Designer Band 사용 토글 추가
- [x] Band 사용 해제 시 band guide / band 속성 / 자동 bandId 지정 비활성화
- [x] Band 사용 해제 시 기존 component `bandId`는 삭제하지 않고 무시
- [x] Viewer에서 `settings.useBands: false`이면 일반 페이지 렌더링으로 처리
- [x] Designer 초기 화면을 빈 리포트로 변경
- [x] 팔레트 컴포넌트 영역 아래 샘플 영역 추가
- [x] 빈 리포트 샘플 추가
- [x] 증적 리포트 샘플 추가
- [x] 테이블 리포트 샘플 추가
- [x] 차트 리포트 샘플 추가
- [x] 밴드 반복 리포트 샘플 추가
- [x] 샘플 선택 UI를 콤보 박스로 변경
- [x] 샘플 리포트 레이아웃을 실제 보고서 형태로 보강

## 기준

- simple is best를 유지한다.
- Designer와 Viewer는 같은 ReportModel을 공유한다.
- 기능은 먼저 `core.js`, `components.js`, `designer.js`, `viewer.js` 안에서 단순하게 구현한다.
- 파일이 커져 유지보수가 어려워질 때만 세부 폴더 분리를 검토한다.

## 1차 고도화: MVP 사용성 안정화

### 편집 기능

- [x] 컴포넌트 복사 / 붙여넣기 구현
- [x] Delete 키로 선택 컴포넌트 삭제
- [x] 방향키로 선택 컴포넌트 이동
- [x] Shift + 방향키로 10px 단위 이동
- [ ] 다중 선택 전 단계로 단일 선택 안정화
- [x] 선택 컴포넌트의 z-index 앞으로 / 뒤로 이동
- [x] snap to grid 켜기 / 끄기 옵션
- [x] grid size 설정 옵션
- [x] zoom 상태에서 드래그 좌표 보정 안정화
- [x] undo / redo 적용 범위 확장

### 속성 패널

- [x] 컴포넌트 타입별 속성 표시 분리
- [x] Text / Data Field 전용 속성 정리
- [x] Rectangle 전용 fill / border 속성 정리
- [x] Table 전용 columns 편집 UI 추가
- [x] Table 컬럼 고정 체크박스 추가
- [x] Table 자동 균등 배분 처리
- [x] Table 일부 고정 컬럼 기준 남은 폭 자동 배분 처리
- [x] font family select box 추가
- [x] font weight select box 추가
- [x] vertical align select box 추가
- [x] color picker 적용
- [x] 숫자 입력값 검증
- [x] 속성 패널 폭 드래그 조절 추가
- [x] 속성 패널 접기 / 펼치기 추가

### 컴포넌트

- [x] Line 컴포넌트 추가
- [x] Image 컴포넌트 기본형 추가
- [x] Date / Time 컴포넌트 추가
- [x] Page Number 컴포넌트 기본형 추가
- [x] Table 컬럼 width 지원
- [x] Table cell 자동 줄바꿈 처리
- [x] Table header style 지원
- [x] Table cell style 지원

### Viewer

- [x] 렌더링 오류 메시지 표시
- [x] JSON 파싱 실패 메시지 표시
- [ ] 빈 데이터 처리 방식 통일
- [ ] print 전용 CSS 정리
- [ ] A4 출력 크기 검증
- [x] viewer zoom preview 추가

### 문서

- [x] `template-schema.md`에 1차 신규 컴포넌트 스키마 추가
- [x] 샘플 템플릿을 2개 이상 추가
- [x] 브라우저 직접 실행 방식 안내 추가

## 2차 고도화: 리포트 엔진 구조 확장

진행 상태: 핵심 band/detail 반복 엔진, page break, page header/footer 반복, group header/footer, parameter 입력 UI, 빈 detail 정책, band 기반 Designer 기초 UX를 구현 완료.

### Band 구조

- [x] page header band 렌더링
- [x] detail band 렌더링
- [x] page footer band 렌더링
- [x] summary band 렌더링
- [x] band별 컴포넌트 소속 구조 적용
- [x] band height 편집 UI 추가
- [x] detail band 반복 렌더링 구조 추가

### 반복 데이터

- [x] Table 배열 바인딩 안정화
- [x] detail band에서 배열 데이터 반복 출력
- [x] `${items[].productName}` 목록 표현식 처리
- [x] row context 기반 Data Field 처리
- [x] 반복 데이터 페이지 넘김 구조 구현
- [x] 빈 배열 표시 옵션 추가
  - `emptyPolicy`: `message`, `blank`, `hide`
  - `emptyMessage`: message 정책일 때 표시할 문구

### Group 구조

- [x] group header 모델 추가
- [x] group footer 모델 추가
- [x] group key expression 추가
- [x] group별 합계 변수 구조 추가
- [x] group 렌더링 순서 정의

메모: 현재 group은 detail band의 `groupBy` 기준으로 연속 row를 묶는다. 그룹별 row 수와 금액 합계는 `groupCount`, `groupTotalAmount`로 제공한다.

### 데이터 기능

- [x] parameters 구조 적용
- [x] parameter 입력 UI 추가
- [x] variables 계산 구조 추가
- [x] sum / count / avg 기본 variable 추가
- [x] format pattern 처리: number
- [x] format pattern 처리: date
- [x] format pattern 처리: currency
- [x] visible condition 처리

메모: parameter는 현재 template JSON의 `parameters` 객체로만 주입된다. Viewer 화면에서 parameter 값을 입력하는 UI는 아직 없다.

### 컴포넌트 확장

- [ ] Barcode 영역 컴포넌트 추가
- [ ] QR Code 영역 컴포넌트 추가
- [x] Chart 컴포넌트 추가
- [x] Chart.js CDN 기반 차트 렌더링 추가
- [x] Chart 컴포넌트 속성 패널 추가
- [x] Chart CDN 미로드 시 fallback 문구 표시
- [x] Image base64 저장 옵션
- [x] Image URL 참조 옵션
- [ ] 컴포넌트 plugin 등록 규칙 문서화

메모: Image는 `src`에 URL 또는 base64 문자열을 넣는 방식으로 동작한다. 별도 업로드 UI는 아직 없다.

### 편집 고도화

- [ ] 정렬 기능: left / center / right / top / middle / bottom
- [ ] 같은 크기로 맞추기
- [ ] 간격 동일하게 배치
- [ ] group selection
- [ ] 컴포넌트 잠금 / 잠금 해제
- [ ] z-index 패널

메모: 2차에서는 band guide와 band height 편집까지만 추가했다. 실제 디자이너 생산성 기능은 별도 작업으로 진행한다.

### 2차 완료 요약

- [x] `ReportModel` 기본 bands 확장
- [x] `bandId` 기반 컴포넌트 소속 구조 지원
- [x] Viewer band 렌더링 추가
- [x] detail band 배열 반복 렌더링 추가
- [x] row context 바인딩 추가
- [x] `${items[].field}` 배열 필드 목록 처리 추가
- [x] `parameters` 접근 구조 추가
- [x] `variables` 계산 구조 추가
- [x] `visibleWhen` 조건 처리 추가
- [x] `format` 기본 처리 추가
- [x] Designer band guide 표시 추가
- [x] Designer band height 기초 편집 UI 추가
- [x] Designer detail band data binding 편집 UI 추가
- [x] Designer detail band groupBy 편집 UI 추가
- [x] Designer detail band emptyPolicy 편집 UI 추가
- [x] Designer band 안에 컴포넌트 드롭 시 bandId 자동 설정
- [x] band 기반 샘플 템플릿 추가
- [x] 2차 엔진 구조 문서 추가

### 2차 잔여 핵심 작업

- [x] page break 구현
- [x] page header/footer 반복 출력
- [x] group header/footer 구현
- [x] parameter 입력 UI 구현
- [x] 빈 detail 데이터 표시 정책 구현
- [x] band 기반 Designer 편집 UX 고도화

### 2차 후속 개선 후보

- [ ] group header가 페이지 하단에 단독으로 남지 않도록 keep-with-next 처리
- [ ] group footer가 다음 페이지로 밀릴 때 group context 유지 검증 강화
- [ ] page footer에서 사용자 정의 page number format 지원
- [ ] parameter 타입 정의 지원
  - [ ] text
  - [ ] number
  - [ ] date
  - [ ] select
- [ ] Designer에서 band 높이를 마우스로 드래그 조절
- [ ] Designer에서 band 추가 / 삭제 / 순서 변경 UI

## 3차 고도화: 출력, 연동, 상용 기능 기반

### 출력 확장

- [ ] browser print 품질 개선
- [ ] CSS paged media 적용
- [ ] page break 제어
- [ ] 반복 table의 페이지 분할
- [ ] header / footer 반복 출력
- [ ] PDF export 어댑터 인터페이스 설계
- [ ] 클라이언트 PDF export 후보 검토
- [ ] 서버 PDF export 후보 검토
- [ ] 인쇄 미리보기 전용 viewer 모드

### 데이터 연동

- [ ] REST API data source 구조 추가
- [ ] data source 테스트 호출 UI
- [ ] request header 설정
- [ ] parameter를 API query/body에 매핑
- [ ] 여러 data source 지원
- [ ] master-detail data source 구조 검토

### 템플릿 관리

- [ ] template version migration 구조
- [ ] template validation 추가
- [ ] component schema validation 추가
- [ ] template 저장소 연동 인터페이스
- [ ] template 목록 / 열기 / 저장 UI
- [ ] template import/export 파일 다운로드

### Designer 생산성

- [ ] ruler 눈금 숫자 표시
- [ ] guide line 표시
- [ ] 컴포넌트 드래그 중 가이드 표시
- [ ] 레이어 패널
- [ ] 스타일 재사용 기능
- [ ] 공통 style preset
- [ ] 단축키 도움말

### Viewer 운영 기능

- [ ] 렌더링 성능 측정
- [ ] 대용량 데이터 렌더링 최적화
- [ ] 페이지 가상화 검토
- [ ] 렌더링 오류 추적 구조
- [ ] viewer embed API 설계
- [ ] 외부 시스템에서 template/data를 주입하는 API 설계
