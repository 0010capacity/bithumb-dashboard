# Bithumb Dashboard - 작업 로드맵

## 프로젝트 타임라인

**예상 기간**: 4주
**시작일**: TBD
**목표 완료일**: TBD

---

## Week 1: 프로젝트 설정 및 기본 인프라

### 1.1 프로젝트 초기화
- [ ] Vite + React 프로젝트 생성
- [ ] Git 저장소 초기화 및 .gitignore 설정
- [ ] 폴더 구조 생성
- [ ] package.json 의존성 설정

**필요 패키지**:
```json
{
  "@mui/material": "^5.x",
  "@mui/icons-material": "^5.x",
  "@emotion/react": "^11.x",
  "@emotion/styled": "^11.x",
  "react-router-dom": "^6.x",
  "zustand": "^4.x",
  "axios": "^1.x",
  "recharts": "^2.x"
}
```

### 1.2 MUI 테마 설정
- [ ] 다크 테마 커스터마이징
- [ ] 색상 팔레트 정의
- [ ] 타이포그래피 설정
- [ ] 공통 스타일 컴포넌트 작성

**파일**:
- `src/theme/theme.js`
- `src/theme/colors.js`

### 1.3 라우팅 및 레이아웃
- [ ] React Router 설정
- [ ] 메인 레이아웃 컴포넌트 작성
- [ ] 네비게이션 바 구현
- [ ] 사이드바 메뉴 구현

**페이지 라우트**:
- `/` - 대시보드
- `/trading` - 거래
- `/portfolio` - 포트폴리오
- `/settings` - 설정

### 1.4 공통 컴포넌트
- [ ] Loading 컴포넌트
- [ ] ErrorBoundary 컴포넌트
- [ ] Card 래퍼 컴포넌트
- [ ] Button 스타일 컴포넌트

---

## Week 2: Public API 연동 및 시장 데이터

### 2.1 Bithumb API 서비스 구축
- [ ] API 클라이언트 설정 (axios)
- [ ] API 엔드포인트 상수 정의
- [ ] 에러 핸들링 유틸리티
- [ ] API 응답 타입 정의

**파일**:
- `src/services/bithumbApi.js`
- `src/services/publicApi.js`
- `src/utils/apiHelpers.js`
- `src/constants/endpoints.js`

### 2.2 마켓 데이터 기능
- [ ] 마켓 코드 조회 API 연동
- [ ] 마켓 리스트 컴포넌트
- [ ] 마켓 검색 및 필터링
- [ ] 즐겨찾기 기능

**컴포넌트**:
- `MarketList.jsx`
- `MarketCard.jsx`
- `MarketSearch.jsx`

### 2.3 실시간 가격 정보
- [ ] Ticker API 연동
- [ ] 현재가 표시 컴포넌트
- [ ] 가격 변동률 표시
- [ ] 자동 새로고침 (polling)

**컴포넌트**:
- `PriceCard.jsx`
- `PriceChange.jsx`
- `TickerInfo.jsx`

### 2.4 호가 및 체결 내역
- [ ] 호가 정보 API 연동
- [ ] 호가창 컴포넌트
- [ ] 최근 체결 내역 API 연동
- [ ] 체결 내역 리스트 컴포넌트

**컴포넌트**:
- `OrderBook.jsx`
- `TradeHistory.jsx`

### 2.5 가격 차트
- [ ] 캔들 데이터 API 연동
- [ ] Recharts 차트 컴포넌트
- [ ] 시간 단위 선택 (분/일/주/월)
- [ ] 차트 인터랙션

**컴포넌트**:
- `CandleChart.jsx`
- `ChartControls.jsx`

---

## Week 3: Private API 및 계좌 관리

### 3.1 API 키 관리 시스템
- [ ] API 키 저장소 (Zustand store)
- [ ] LocalStorage 저장/불러오기
- [ ] 세션 전용 모드
- [ ] API 키 유효성 검증

**파일**:
- `src/store/apiKeyStore.js`
- `src/utils/storage.js`
- `src/utils/encryption.js` (선택사항)

### 3.2 설정 페이지
- [ ] API 키 입력 폼
- [ ] 저장 옵션 선택
- [ ] 키 표시/숨김 토글
- [ ] 키 삭제 기능
- [ ] 보안 안내 문구

**페이지**:
- `src/pages/Settings.jsx`

**컴포넌트**:
- `ApiKeyForm.jsx`
- `SecurityNotice.jsx`

### 3.3 Private API 서비스
- [ ] API 인증 헤더 생성
- [ ] Private API 함수 구현
- [ ] 전체 계좌 조회
- [ ] 주문 가능 정보 조회

**파일**:
- `src/services/privateApi.js`
- `src/services/authService.js`

### 3.4 포트폴리오 대시보드
- [ ] 계좌 조회 API 연동
- [ ] 보유 자산 리스트
- [ ] 각 코인별 현재 가치 계산
- [ ] 총 자산 가치 표시
- [ ] 자산 분포 차트

**페이지**:
- `src/pages/Portfolio.jsx`

**컴포넌트**:
- `AssetList.jsx`
- `AssetCard.jsx`
- `TotalValue.jsx`
- `PortfolioChart.jsx`

### 3.5 주문 내역 조회
- [ ] 주문 리스트 API 연동
- [ ] 개별 주문 조회
- [ ] 체결/미체결 필터
- [ ] 주문 상태 표시

**컴포넌트**:
- `OrderList.jsx`
- `OrderCard.jsx`
- `OrderStatus.jsx`

---

## Week 4: 거래 기능 및 최종 배포

### 4.1 간편 거래 인터페이스
- [ ] 매수/매도 탭 UI
- [ ] 시장가/지정가 선택
- [ ] 금액 입력 필드
- [ ] 사전 설정 금액 버튼 (10만/50만/100만)
- [ ] 퍼센트 버튼 (25%/50%/75%/100%)
- [ ] 예상 수량/금액 계산

**페이지**:
- `src/pages/Trading.jsx`

**컴포넌트**:
- `TradingPanel.jsx`
- `OrderForm.jsx`
- `QuickAmountButtons.jsx`
- `OrderPreview.jsx`

### 4.2 주문 실행 기능
- [ ] 주문하기 API 연동
- [ ] 주문 확인 다이얼로그
- [ ] 주문 결과 피드백
- [ ] 성공/실패 메시지
- [ ] 주문 후 자동 새로고침

**컴포넌트**:
- `OrderConfirmDialog.jsx`
- `OrderResult.jsx`

### 4.3 주문 취소 기능
- [ ] 주문 취소 API 연동
- [ ] 취소 확인 다이얼로그
- [ ] 취소 결과 피드백

**컴포넌트**:
- `CancelOrderDialog.jsx`

### 4.4 메인 대시보드
- [ ] 종합 정보 표시
- [ ] 포트폴리오 요약
- [ ] 시장 동향
- [ ] 빠른 거래 위젯
- [ ] 최근 주문 내역

**페이지**:
- `src/pages/Dashboard.jsx`

**컴포넌트**:
- `PortfolioSummary.jsx`
- `MarketOverview.jsx`
- `QuickTrade.jsx`
- `RecentOrders.jsx`

### 4.5 에러 처리 및 사용자 피드백
- [ ] 전역 에러 핸들러
- [ ] Toast 알림 시스템
- [ ] API 에러 메시지 처리
- [ ] 로딩 상태 관리
- [ ] 재시도 로직

**파일**:
- `src/utils/errorHandler.js`
- `src/components/common/Toast.jsx`
- `src/hooks/useApi.js`

### 4.6 성능 최적화
- [ ] React.memo 적용
- [ ] useMemo/useCallback 최적화
- [ ] 불필요한 리렌더링 방지
- [ ] API 호출 중복 방지
- [ ] 이미지 최적화

### 4.7 반응형 디자인
- [ ] 모바일 레이아웃 조정
- [ ] 태블릿 레이아웃 조정
- [ ] 터치 인터랙션 개선
- [ ] 브레이크포인트 설정

### 4.8 테스트
- [ ] 주요 기능 수동 테스트
- [ ] API 키 관리 테스트
- [ ] 주문 플로우 테스트
- [ ] 에러 케이스 테스트
- [ ] 다양한 브라우저 테스트

### 4.9 Firebase 배포
- [ ] Firebase 프로젝트 생성
- [ ] Firebase CLI 설정
- [ ] firebase.json 설정
- [ ] 빌드 최적화
- [ ] 프로덕션 배포
- [ ] 환경변수 설정

**파일**:
- `firebase.json`
- `.firebaserc`
- `.env.production`

### 4.10 문서화
- [ ] README.md 작성
- [ ] 사용자 가이드 작성
- [ ] API 키 발급 방법 안내
- [ ] 배포 가이드
- [ ] 코드 주석 정리

---

## 우선순위 기능

### P0 (필수)
- 프로젝트 설정 및 MUI 테마
- API 키 입력 및 저장
- 포트폴리오 조회 (보유 자산)
- 시장 가격 정보
- 기본 매수/매도 주문

### P1 (중요)
- 호가창
- 체결 내역
- 주문 취소
- 주문 내역 조회
- 간편 주문 버튼

### P2 (선택)
- 가격 차트
- 마켓 검색
- 즐겨찾기
- 자산 분포 차트
- 알림 기능

---

## 기술적 고려사항

### API 호출 최적화
- 불필요한 API 호출 최소화
- 캐싱 전략 수립
- Polling 간격 조정 (1-5초)
- Rate limiting 대응

### 보안
- API 키 암호화 저장 검토
- XSS 방어
- HTTPS 강제
- Content Security Policy 설정

### 사용자 경험
- 로딩 인디케이터 일관성
- 에러 메시지 명확성
- 확인 다이얼로그 (중요 작업)
- 키보드 단축키 지원

### 성능
- Code splitting
- Lazy loading
- 메모이제이션
- Virtual scrolling (긴 리스트)

---

## 체크포인트

### Week 1 완료 조건
- 프로젝트 실행 가능
- MUI 다크 테마 적용
- 기본 라우팅 작동
- 레이아웃 완성

### Week 2 완료 조건
- 모든 Public API 연동 완료
- 시장 데이터 표시
- 실시간 가격 업데이트
- 차트 표시

### Week 3 완료 조건
- API 키 저장/불러오기 작동
- 포트폴리오 조회 성공
- 주문 내역 조회 성공
- Private API 인증 작동

### Week 4 완료 조건
- 주문하기 기능 작동
- 주문 취소 기능 작동
- Firebase 배포 완료
- 문서화 완료

---

## 리스크 및 대응

### 리스크 1: API 인증 복잡도
**대응**: Bithumb API 문서 정독, 인증 로직 우선 구현

### 리스크 2: 실시간 데이터 동기화
**대응**: WebSocket 대신 Polling 사용, 최적 간격 테스트

### 리스크 3: 모바일 반응형
**대응**: 초기부터 모바일 우선 디자인, 지속적 테스트

### 리스크 4: 보안 이슈
**대응**: 보안 베스트 프랙티스 준수, 사용자 교육

---

## 다음 단계

1. **즉시 시작**: 프로젝트 초기화 및 MUI 설정
2. **첫 목표**: Week 1 완료 조건 달성
3. **정기 리뷰**: 주간 진행상황 점검
4. **유연한 조정**: 필요시 우선순위 재조정

---

## 참고사항

- 모든 작업은 Git commit 단위로 관리
- 각 기능은 독립적으로 테스트 가능해야 함
- 코드 리뷰는 주요 기능 완성 시점에 수행
- 문서는 개발과 동시에 작성