# 자산 잔액 로딩 문제 수정 가이드

## 🔍 문제 분석

거래 페이지에서 "자산이 없다"고 표시되는 문제가 발생했습니다. 실제로는 한화(KRW)가 있지만 매수할 수 없었던 이유는:

### 근본 원인
1. **Portfolio 페이지에서만 계좌 정보 로드**: 포트폴리오 페이지(`Portfolio.jsx`)에서만 `getAccounts()` API를 호출해서 계좌 정보를 로드
2. **Trading 페이지에서 계좌 정보 미로드**: 거래 페이지(`Trading.jsx`)에서는 계좌 정보를 로드하지 않음
3. **App 초기화 시 미로드**: 앱 시작 시에도 자동으로 계좌 정보를 로드하지 않음

결과:
- Portfolio 페이지 방문 후 Trading 페이지로 이동 → ✅ 잔액 표시됨
- Trading 페이지 직접 접속 → ❌ 잔액 표시 안 됨 (portfolioStore의 accounts가 비어있음)

```
Portfolio Store의 getBalanceForCurrency('KRW') 호출
    ↓
accounts 배열이 비어있음 (계좌 정보를 아직 못 가져옴)
    ↓
{ balance: 0, locked: 0, total: 0, avg_buy_price: 0 } 반환
    ↓
OrderPanel에서 krwBalance.balance = 0으로 인식
    ↓
"보유 KRW가 부족합니다" 에러 발생
```

## ✅ 해결 방법

### 변경 사항: Trading.jsx

**Trading 페이지에서 마운트될 때 자동으로 계좌 정보를 로드하도록 수정했습니다.**

```javascript
// 1. Portfolio Store 임포트 추가
import usePortfolioStore from "../store/portfolioStore";
import { getAccounts } from "../services/privateApi";
import { getTicker } from "../services/publicApi";

// 2. Store에서 필요한 함수들 가져오기
const { accounts, setAccounts, calculateTotalValue, setLoading, setError } =
  usePortfolioStore();

// 3. 컴포넌트 마운트 시 계좌 정보 자동 로드
useEffect(() => {
  if (!hasKeys() || accounts.length > 0) {
    return; // API 키 없거나 이미 로드된 경우 스킵
  }

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const accountsData = await getAccounts();
      setAccounts(accountsData);

      // 보유 중인 코인의 현재가 조회
      const holdingCurrencies = accountsData
        .filter((acc) => {
          const balance = parseFloat(acc.balance) || 0;
          const locked = parseFloat(acc.locked) || 0;
          return balance + locked > 0 && acc.currency !== "KRW";
        })
        .map((acc) => `KRW-${acc.currency}`);

      if (holdingCurrencies.length > 0) {
        const tickersData = await getTicker(holdingCurrencies);
        const tickersMap = {};
        tickersData.forEach((ticker) => {
          tickersMap[ticker.market] = ticker;
        });
        calculateTotalValue(tickersMap);
      } else {
        calculateTotalValue({});
      }
    } catch (err) {
      console.error("계좌 정보 로드 실패:", err);
      setError(err.message || "계좌 정보를 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  loadAccounts();
}, [hasKeys(), accounts.length, setAccounts, calculateTotalValue, setLoading, setError]);
```

## 🎯 이제 해결된 것들

| 상황 | 이전 | 이후 |
|------|------|------|
| Portfolio 방문 후 Trading 이동 | ✅ 잔액 표시 | ✅ 잔액 표시 |
| Trading 직접 접속 | ❌ 잔액 없음 | ✅ 잔액 표시 |
| Trading에서 매수 시도 | ❌ 자산 부족 오류 | ✅ 정상 매수 가능 |

## 🔄 동작 흐름

```
Trading 페이지 마운트
    ↓
hasKeys() 확인 (API 키 설정됨?)
    ↓
accounts.length 확인 (이미 로드됨?)
    ↓
둘 다 OK면 → getAccounts() 호출
    ↓
portfolioStore에 계좌 정보 저장
    ↓
OrderPanel에서 getBalanceForCurrency('KRW') 호출
    ↓
✅ 정상적으로 KRW 잔액 표시
    ↓
매수 시 잔액 확인 통과 → 주문 가능
```

## 📋 최적화 포인트

1. **중복 로드 방지**: `accounts.length > 0` 조건으로 이미 로드된 경우 스킵
2. **성능 고려**: 페이지 마운트 시만 로드 (불필요한 반복 호출 방지)
3. **오류 처리**: try-catch로 실패 상황 처리

## 🧪 테스트 방법

1. **테스트 1: 직접 접속**
   - 앱 새로고침 후 거래 페이지 직접 접속
   - "주문 가능 (KRW)" 섹션에서 잔액 확인
   - ✅ 금액이 표시되어야 함

2. **테스트 2: 페이지 네비게이션**
   - 포트폴리오 페이지 방문
   - 거래 페이지로 이동
   - ✅ 여전히 정상적으로 잔액 표시됨

3. **테스트 3: 매수 시도**
   - 거래 패널에서 "매수" 탭 선택
   - 매수 금액/수량 입력
   - "매수" 버튼 클릭
   - ✅ 자산 부족 오류 없이 주문 진행됨

## 📚 관련 파일

- `src/pages/Trading.jsx` - 수정됨
- `src/store/portfolioStore.js` - 기존 (변경 없음)
- `src/components/trading/OrderPanel.jsx` - 기존 (변경 없음)

## 💡 향후 개선 사항

더 나은 사용자 경험을 위한 추가 개선:

1. **자동 새로고침**: 일정 시간마다 잔액 자동 업데이트
2. **실시간 표시**: WebSocket으로 실시간 잔액 업데이트
3. **로딩 상태 표시**: 계좌 정보 로딩 중 스핀휠 표시
4. **중앙 집중식 로드**: App.jsx에서 API 키 로드 시점에 계좌 정보도 함께 로드
