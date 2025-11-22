# Bithumb Dashboard

빗썸 거래소 간편 대시보드 - 초보자도 쉽게 사용하는 암호화폐 거래 웹 애플리케이션

## 프로젝트 소개

Bithumb Dashboard는 빗썸 API를 활용하여 암호화폐 거래를 더욱 쉽고 직관적으로 만드는 웹 애플리케이션입니다. 복잡한 거래소 인터페이스를 단순화하여 초보자도 쉽게 거래하고 자산을 관리할 수 있습니다.

### 주요 기능

- **간편한 거래**: 원클릭 매수/매도, 사전 설정 금액 버튼
- **포트폴리오 관리**: 보유 자산과 총 가치를 한눈에 확인
- **실시간 시장 정보**: 현재가, 호가, 체결 내역, 차트
- **안전한 API 키 관리**: 로컬 저장으로 보안 강화
- **미니멀 디자인**: 깔끔한 다크 테마 인터페이스

## 기술 스택

- **Frontend**: React 18, Vite
- **UI Library**: Material-UI (MUI)
- **State Management**: Zustand
- **Routing**: React Router v6
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Deployment**: Firebase Hosting

## 시작하기

### 필수 요구사항

- Node.js 18.x 이상
- npm 또는 yarn
- 빗썸 API 키 (거래를 위해 필요)

### 설치

```bash
# 저장소 클론
git clone https://github.com/yourusername/bithumb-dashboard.git

# 프로젝트 디렉토리로 이동
cd bithumb-dashboard

# 의존성 설치
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속하세요.

### 빌드

```bash
npm run build
```

빌드된 파일은 `dist` 폴더에 생성됩니다.

### 프리뷰

```bash
npm run preview
```

## API 키 설정

1. [빗썸 웹사이트](https://www.bithumb.com)에 로그인
2. 마이페이지 → API 관리로 이동
3. 새 API 키 발급 (읽기 및 거래 권한만 부여 권장)
4. 애플리케이션의 '설정' 페이지에서 API 키 입력
5. LocalStorage 저장 여부 선택

⚠️ **보안 주의사항**:
- 출금 권한이 있는 API 키는 사용하지 마세요
- API 키는 절대 공개 저장소에 커밋하지 마세요
- 키가 노출되었다면 즉시 재발급하세요

## 프로젝트 구조

```
bithumb-dashboard/
├── docs/                    # 프로젝트 문서
│   ├── PROJECT_OVERVIEW.md  # 프로젝트 개요
│   └── ROADMAP.md          # 개발 로드맵
├── public/                 # 정적 파일
├── src/
│   ├── components/         # React 컴포넌트
│   │   ├── common/        # 공통 컴포넌트
│   │   ├── market/        # 시장 정보 컴포넌트
│   │   ├── portfolio/     # 포트폴리오 컴포넌트
│   │   └── trading/       # 거래 관련 컴포넌트
│   ├── pages/             # 페이지 컴포넌트
│   ├── services/          # API 서비스
│   ├── store/             # 상태 관리
│   ├── hooks/             # 커스텀 훅
│   ├── utils/             # 유틸리티 함수
│   ├── theme/             # MUI 테마 설정
│   ├── constants/         # 상수 정의
│   ├── App.jsx            # 메인 앱 컴포넌트
│   └── main.jsx           # 엔트리 포인트
├── index.html             # HTML 템플릿
├── vite.config.js         # Vite 설정
└── package.json           # 프로젝트 설정
```

## 주요 페이지

- **대시보드** (`/`): 전체 자산 요약 및 시장 동향
- **거래** (`/trading`): 간편 매수/매도 인터페이스
- **포트폴리오** (`/portfolio`): 보유 자산 상세 조회
- **설정** (`/settings`): API 키 관리 및 앱 설정

## 개발 가이드

### 컴포넌트 작성 규칙

- 함수형 컴포넌트 사용
- 파일명은 PascalCase (예: `MarketCard.jsx`)
- Props 구조 분해 할당 사용
- 이모지 사용 자제, 미니멀 디자인 유지

### 스타일링

- MUI의 `sx` prop 사용
- 테마의 색상 팔레트 활용
- 반응형 디자인 고려 (모바일 우선)

### API 호출

```javascript
// services/publicApi.js 또는 privateApi.js 사용
import { getMarkets, getTicker } from '../services/publicApi';

const markets = await getMarkets();
const ticker = await getTicker('KRW-BTC');
```

## 배포

### Firebase Hosting

```bash
# Firebase CLI 설치
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 초기화
firebase init hosting

# 빌드
npm run build

# 배포
firebase deploy
```

## 로드맵

자세한 개발 로드맵은 [ROADMAP.md](./docs/ROADMAP.md)를 참조하세요.

### Phase 1 (Week 1) - ✅ 완료
- [x] 프로젝트 초기화
- [x] MUI 다크 테마 설정
- [x] 기본 레이아웃 및 라우팅
- [x] 페이지 스켈레톤 생성

### Phase 2 (Week 2) - ✅ 완료
- [x] Public API 연동
- [x] 시장 데이터 표시
- [x] 실시간 가격 정보 (5초마다 자동 업데이트)
- [x] 호가창 구현 (실시간)
- [x] 체결 내역 구현 (실시간)
- [x] 마켓 리스트 (검색, 즐겨찾기)

### Phase 3 (Week 3) - ✅ 완료
- [x] Private API 연동
- [x] 포트폴리오 조회 및 자산 가치 계산
- [x] 수익률 및 평가 손익 표시
- [x] 주문 내역 조회
- [x] 주문 취소 기능

### Phase 4 (Week 4) - ✅ 완료
- [x] 거래 기능 구현 (매수/매도)
- [x] 시장가/지정가 주문
- [x] 퍼센트 및 금액 빠른 입력
- [x] 주문 확인 다이얼로그
- [x] Firebase 배포 준비

## 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 라이선스

This project is licensed under the ISC License.

## 문의

프로젝트에 대한 문의사항이나 버그 리포트는 GitHub Issues를 이용해주세요.

## 면책 조항

이 애플리케이션은 교육 및 개인 사용 목적으로 제작되었습니다. 암호화폐 거래는 높은 위험을 수반하며, 모든 투자 결정에 대한 책임은 사용자 본인에게 있습니다.