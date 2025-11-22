import { create } from 'zustand';

/**
 * 포트폴리오 상태 관리 스토어
 * 계좌 정보, 자산 가치, 수익률 등을 관리합니다.
 */

const usePortfolioStore = create((set, get) => ({
  // 상태
  accounts: [], // 전체 계좌 정보
  totalAssetValue: 0, // 총 자산 가치 (KRW)
  totalInvestment: 0, // 총 투자금액
  totalProfit: 0, // 총 수익금액
  profitRate: 0, // 수익률 (%)
  isLoading: false,
  error: null,
  lastUpdate: null,

  // 계좌 정보 설정
  setAccounts: (accounts) => {
    set({
      accounts,
      error: null,
      lastUpdate: Date.now(),
    });
  },

  // 총 자산 가치 계산 및 설정
  calculateTotalValue: (tickers) => {
    const { accounts } = get();
    let totalValue = 0;
    let totalInvestment = 0;

    accounts.forEach((account) => {
      const currency = account.currency;
      const balance = parseFloat(account.balance) || 0;
      const locked = parseFloat(account.locked) || 0;
      const totalAmount = balance + locked;
      const avgBuyPrice = parseFloat(account.avg_buy_price) || 0;

      if (currency === 'KRW') {
        // 원화는 그대로
        totalValue += totalAmount;
      } else {
        // 코인은 현재가로 환산
        const marketCode = `KRW-${currency}`;
        const ticker = tickers[marketCode];

        if (ticker && ticker.trade_price) {
          const currentValue = totalAmount * ticker.trade_price;
          totalValue += currentValue;

          // 투자금액 계산 (평균 매수가 * 수량)
          if (avgBuyPrice > 0) {
            totalInvestment += totalAmount * avgBuyPrice;
          }
        }
      }
    });

    const totalProfit = totalValue - totalInvestment;
    const profitRate = totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;

    set({
      totalAssetValue: totalValue,
      totalInvestment,
      totalProfit,
      profitRate,
      lastUpdate: Date.now(),
    });

    return totalValue;
  },

  // 보유 중인 코인 가져오기 (잔액이 있는 것만)
  getHoldingAccounts: () => {
    const { accounts } = get();
    return accounts.filter((account) => {
      const balance = parseFloat(account.balance) || 0;
      const locked = parseFloat(account.locked) || 0;
      return balance + locked > 0;
    });
  },

  // 특정 화폐의 잔액 정보 가져오기
  getBalanceForCurrency: (currency) => {
    const { accounts } = get();
    const account = accounts.find((acc) => acc.currency === currency);

    if (!account) {
      return {
        balance: 0,
        locked: 0,
        total: 0,
        avg_buy_price: 0,
      };
    }

    const balance = parseFloat(account.balance) || 0;
    const locked = parseFloat(account.locked) || 0;

    return {
      balance,
      locked,
      total: balance + locked,
      avg_buy_price: parseFloat(account.avg_buy_price) || 0,
    };
  },

  // 코인별 자산 가치 계산
  calculateAssetsByTickers: (tickers) => {
    const { accounts } = get();
    const holdings = accounts.filter((account) => {
      const balance = parseFloat(account.balance) || 0;
      const locked = parseFloat(account.locked) || 0;
      return balance + locked > 0 && account.currency !== 'KRW';
    });

    return holdings.map((account) => {
      const currency = account.currency;
      const balance = parseFloat(account.balance) || 0;
      const locked = parseFloat(account.locked) || 0;
      const totalAmount = balance + locked;
      const avgBuyPrice = parseFloat(account.avg_buy_price) || 0;

      const marketCode = `KRW-${currency}`;
      const ticker = tickers[marketCode];

      const currentPrice = ticker?.trade_price || 0;
      const currentValue = totalAmount * currentPrice;
      const investmentValue = totalAmount * avgBuyPrice;
      const profit = currentValue - investmentValue;
      const profitRate = investmentValue > 0 ? (profit / investmentValue) * 100 : 0;

      return {
        currency,
        marketCode,
        balance,
        locked,
        totalAmount,
        avgBuyPrice,
        currentPrice,
        currentValue,
        investmentValue,
        profit,
        profitRate,
        ticker,
      };
    }).sort((a, b) => b.currentValue - a.currentValue);
  },

  // KRW 잔액 가져오기
  getKRWBalance: () => {
    const { accounts } = get();
    const krwAccount = accounts.find((acc) => acc.currency === 'KRW');

    if (!krwAccount) {
      return {
        balance: 0,
        locked: 0,
        total: 0,
      };
    }

    const balance = parseFloat(krwAccount.balance) || 0;
    const locked = parseFloat(krwAccount.locked) || 0;

    return {
      balance,
      locked,
      total: balance + locked,
    };
  },

  // 로딩 상태 설정
  setLoading: (isLoading) => {
    set({ isLoading });
  },

  // 에러 설정
  setError: (error) => {
    set({ error, isLoading: false });
  },

  // 에러 초기화
  clearError: () => {
    set({ error: null });
  },

  // 전체 상태 초기화
  reset: () => {
    set({
      accounts: [],
      totalAssetValue: 0,
      totalInvestment: 0,
      totalProfit: 0,
      profitRate: 0,
      isLoading: false,
      error: null,
      lastUpdate: null,
    });
  },
}));

export default usePortfolioStore;
