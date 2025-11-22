import { create } from 'zustand';

/**
 * 마켓 데이터 상태 관리 스토어
 * 시장 정보, 현재가, 호가 등을 관리합니다.
 */

const useMarketStore = create((set, get) => ({
  // 상태
  markets: [], // 전체 마켓 목록
  tickers: {}, // 현재가 정보 (market code를 key로 사용)
  orderbooks: {}, // 호가 정보
  trades: {}, // 체결 내역
  selectedMarket: null, // 현재 선택된 마켓
  favorites: [], // 즐겨찾기 마켓
  isLoading: false,
  error: null,
  lastUpdate: null,

  // 마켓 목록 설정
  setMarkets: (markets) => {
    set({
      markets,
      error: null,
      lastUpdate: Date.now(),
    });
  },

  // 현재가 정보 설정 (단일)
  setTicker: (ticker) => {
    const { tickers } = get();
    set({
      tickers: {
        ...tickers,
        [ticker.market]: ticker,
      },
      lastUpdate: Date.now(),
    });
  },

  // 현재가 정보 설정 (다중)
  setTickers: (tickersArray) => {
    const newTickers = {};
    tickersArray.forEach((ticker) => {
      newTickers[ticker.market] = ticker;
    });

    set({
      tickers: {
        ...get().tickers,
        ...newTickers,
      },
      lastUpdate: Date.now(),
    });
  },

  // 호가 정보 설정
  setOrderbook: (market, orderbook) => {
    const { orderbooks } = get();
    set({
      orderbooks: {
        ...orderbooks,
        [market]: orderbook,
      },
      lastUpdate: Date.now(),
    });
  },

  // 체결 내역 설정
  setTrades: (market, trades) => {
    const { trades: currentTrades } = get();
    set({
      trades: {
        ...currentTrades,
        [market]: trades,
      },
      lastUpdate: Date.now(),
    });
  },

  // 선택된 마켓 설정
  setSelectedMarket: (marketCode) => {
    set({ selectedMarket: marketCode });
  },

  // 즐겨찾기 추가
  addFavorite: (marketCode) => {
    const { favorites } = get();
    if (!favorites.includes(marketCode)) {
      const newFavorites = [...favorites, marketCode];
      set({ favorites: newFavorites });
      localStorage.setItem('bithumb_favorites', JSON.stringify(newFavorites));
    }
  },

  // 즐겨찾기 제거
  removeFavorite: (marketCode) => {
    const { favorites } = get();
    const newFavorites = favorites.filter((m) => m !== marketCode);
    set({ favorites: newFavorites });
    localStorage.setItem('bithumb_favorites', JSON.stringify(newFavorites));
  },

  // 즐겨찾기 토글
  toggleFavorite: (marketCode) => {
    const { favorites } = get();
    if (favorites.includes(marketCode)) {
      get().removeFavorite(marketCode);
    } else {
      get().addFavorite(marketCode);
    }
  },

  // 즐겨찾기 여부 확인
  isFavorite: (marketCode) => {
    const { favorites } = get();
    return favorites.includes(marketCode);
  },

  // 즐겨찾기 초기화 (LocalStorage에서 불러오기)
  loadFavorites: () => {
    const stored = localStorage.getItem('bithumb_favorites');
    if (stored) {
      try {
        const favorites = JSON.parse(stored);
        set({ favorites });
      } catch (error) {
        console.error('즐겨찾기 불러오기 실패:', error);
      }
    }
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

  // 특정 마켓의 현재가 가져오기
  getTicker: (marketCode) => {
    const { tickers } = get();
    return tickers[marketCode] || null;
  },

  // 특정 마켓의 호가 가져오기
  getOrderbook: (marketCode) => {
    const { orderbooks } = get();
    return orderbooks[marketCode] || null;
  },

  // 특정 마켓의 체결 내역 가져오기
  getTrades: (marketCode) => {
    const { trades } = get();
    return trades[marketCode] || [];
  },

  // KRW 마켓만 필터링
  getKRWMarkets: () => {
    const { markets } = get();
    return markets.filter((market) => market.market.startsWith('KRW-'));
  },

  // 즐겨찾기 마켓만 가져오기
  getFavoriteMarkets: () => {
    const { markets, favorites } = get();
    return markets.filter((market) => favorites.includes(market.market));
  },

  // 마켓 검색
  searchMarkets: (keyword) => {
    const { markets } = get();
    if (!keyword) return markets;

    const lowerKeyword = keyword.toLowerCase();
    return markets.filter(
      (market) =>
        market.korean_name.toLowerCase().includes(lowerKeyword) ||
        market.english_name.toLowerCase().includes(lowerKeyword) ||
        market.market.toLowerCase().includes(lowerKeyword)
    );
  },

  // 상위 거래량 마켓 가져오기
  getTopVolumeMarkets: (limit = 10) => {
    const { markets, tickers } = get();
    const marketsWithVolume = markets
      .map((market) => ({
        ...market,
        ticker: tickers[market.market],
      }))
      .filter((market) => market.ticker)
      .sort(
        (a, b) =>
          (b.ticker.acc_trade_price_24h || 0) - (a.ticker.acc_trade_price_24h || 0)
      );

    return marketsWithVolume.slice(0, limit);
  },

  // 상승률 상위 마켓 가져오기
  getTopGainersMarkets: (limit = 10) => {
    const { markets, tickers } = get();
    const marketsWithChange = markets
      .map((market) => ({
        ...market,
        ticker: tickers[market.market],
      }))
      .filter((market) => market.ticker && market.ticker.change === 'RISE')
      .sort(
        (a, b) =>
          (b.ticker.signed_change_rate || 0) - (a.ticker.signed_change_rate || 0)
      );

    return marketsWithChange.slice(0, limit);
  },

  // 하락률 상위 마켓 가져오기
  getTopLosersMarkets: (limit = 10) => {
    const { markets, tickers } = get();
    const marketsWithChange = markets
      .map((market) => ({
        ...market,
        ticker: tickers[market.market],
      }))
      .filter((market) => market.ticker && market.ticker.change === 'FALL')
      .sort(
        (a, b) =>
          (a.ticker.signed_change_rate || 0) - (b.ticker.signed_change_rate || 0)
      );

    return marketsWithChange.slice(0, limit);
  },

  // 전체 상태 초기화
  reset: () => {
    set({
      markets: [],
      tickers: {},
      orderbooks: {},
      trades: {},
      selectedMarket: null,
      isLoading: false,
      error: null,
      lastUpdate: null,
      // 즐겨찾기는 유지
    });
  },
}));

export default useMarketStore;
