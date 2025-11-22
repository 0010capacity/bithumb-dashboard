import { publicApi } from './bithumbApi';
import { PUBLIC_API } from '../constants/endpoints';

/**
 * Public API 함수들
 * 인증 없이 호출 가능한 시장 데이터 API
 */

/**
 * 마켓 코드 조회
 * @param {boolean} isDetails - 상세 정보 포함 여부
 * @returns {Promise<Array>} 마켓 정보 배열
 */
export const getMarkets = async (isDetails = false) => {
  try {
    const data = await publicApi.get(PUBLIC_API.MARKET_ALL, { isDetails });
    return data;
  } catch (error) {
    console.error('마켓 코드 조회 실패:', error);
    throw error;
  }
};

/**
 * 현재가 정보 조회
 * @param {string|Array} markets - 마켓 코드 (예: 'KRW-BTC' 또는 ['KRW-BTC', 'KRW-ETH'])
 * @returns {Promise<Array>} 현재가 정보 배열
 */
export const getTicker = async (markets) => {
  try {
    const marketString = Array.isArray(markets) ? markets.join(',') : markets;
    const data = await publicApi.get(PUBLIC_API.TICKER, { markets: marketString });
    return data;
  } catch (error) {
    console.error('현재가 정보 조회 실패:', error);
    throw error;
  }
};

/**
 * 여러 마켓의 현재가 정보를 한번에 조회
 * @param {Array<string>} markets - 마켓 코드 배열
 * @returns {Promise<Array>} 현재가 정보 배열
 */
export const getMultipleTickers = async (markets) => {
  try {
    if (!Array.isArray(markets) || markets.length === 0) {
      return [];
    }

    // 최대 100개씩 나눠서 요청 (API 제한이 있을 수 있음)
    const chunkSize = 100;
    const chunks = [];
    for (let i = 0; i < markets.length; i += chunkSize) {
      chunks.push(markets.slice(i, i + chunkSize));
    }

    const results = await Promise.all(
      chunks.map(chunk => getTicker(chunk))
    );

    return results.flat();
  } catch (error) {
    console.error('여러 마켓 현재가 조회 실패:', error);
    throw error;
  }
};

/**
 * 호가 정보 조회
 * @param {string|Array} markets - 마켓 코드
 * @returns {Promise<Array>} 호가 정보 배열
 */
export const getOrderbook = async (markets) => {
  try {
    const marketString = Array.isArray(markets) ? markets.join(',') : markets;
    const data = await publicApi.get(PUBLIC_API.ORDERBOOK, { markets: marketString });
    return data;
  } catch (error) {
    console.error('호가 정보 조회 실패:', error);
    throw error;
  }
};

/**
 * 최근 체결 내역 조회
 * @param {string} market - 마켓 코드
 * @param {string} to - 마지막 체결 시각 (HHmmss 또는 HH:mm:ss)
 * @param {number} count - 체결 개수 (최대 500)
 * @param {string} cursor - 페이지네이션 커서
 * @param {number} daysAgo - 최근 체결 날짜 기준 (7일 이내, 0일 경우 당일)
 * @returns {Promise<Array>} 체결 내역 배열
 */
export const getTradesTicks = async (market, options = {}) => {
  try {
    const { to, count = 100, cursor, daysAgo = 0 } = options;
    const params = {
      market,
      count,
    };

    if (to) params.to = to;
    if (cursor) params.cursor = cursor;
    if (daysAgo) params.daysAgo = daysAgo;

    const data = await publicApi.get(PUBLIC_API.TRADES_TICKS, params);
    return data;
  } catch (error) {
    console.error('체결 내역 조회 실패:', error);
    throw error;
  }
};

/**
 * 분 캔들 조회
 * @param {string} market - 마켓 코드
 * @param {number} unit - 분 단위 (1, 3, 5, 10, 15, 30, 60, 240)
 * @param {string} to - 마지막 캔들 시각 (yyyy-MM-dd'T'HH:mm:ss'Z')
 * @param {number} count - 캔들 개수 (최대 200)
 * @returns {Promise<Array>} 캔들 데이터 배열
 */
export const getCandlesMinutes = async (market, unit = 1, options = {}) => {
  try {
    const { to, count = 200 } = options;
    const params = {
      market,
      count,
    };

    if (to) params.to = to;

    const data = await publicApi.get(`${PUBLIC_API.CANDLE_MINUTES}/${unit}`, params);
    return data;
  } catch (error) {
    console.error('분 캔들 조회 실패:', error);
    throw error;
  }
};

/**
 * 일 캔들 조회
 * @param {string} market - 마켓 코드
 * @param {string} to - 마지막 캔들 시각
 * @param {number} count - 캔들 개수 (최대 200)
 * @param {string} convertingPriceUnit - 종가 환산 화폐 단위
 * @returns {Promise<Array>} 캔들 데이터 배열
 */
export const getCandlesDays = async (market, options = {}) => {
  try {
    const { to, count = 200, convertingPriceUnit } = options;
    const params = {
      market,
      count,
    };

    if (to) params.to = to;
    if (convertingPriceUnit) params.convertingPriceUnit = convertingPriceUnit;

    const data = await publicApi.get(PUBLIC_API.CANDLE_DAYS, params);
    return data;
  } catch (error) {
    console.error('일 캔들 조회 실패:', error);
    throw error;
  }
};

/**
 * 주 캔들 조회
 * @param {string} market - 마켓 코드
 * @param {string} to - 마지막 캔들 시각
 * @param {number} count - 캔들 개수 (최대 200)
 * @returns {Promise<Array>} 캔들 데이터 배열
 */
export const getCandlesWeeks = async (market, options = {}) => {
  try {
    const { to, count = 200 } = options;
    const params = {
      market,
      count,
    };

    if (to) params.to = to;

    const data = await publicApi.get(PUBLIC_API.CANDLE_WEEKS, params);
    return data;
  } catch (error) {
    console.error('주 캔들 조회 실패:', error);
    throw error;
  }
};

/**
 * 월 캔들 조회
 * @param {string} market - 마켓 코드
 * @param {string} to - 마지막 캔들 시각
 * @param {number} count - 캔들 개수 (최대 200)
 * @returns {Promise<Array>} 캔들 데이터 배열
 */
export const getCandlesMonths = async (market, options = {}) => {
  try {
    const { to, count = 200 } = options;
    const params = {
      market,
      count,
    };

    if (to) params.to = to;

    const data = await publicApi.get(PUBLIC_API.CANDLE_MONTHS, params);
    return data;
  } catch (error) {
    console.error('월 캔들 조회 실패:', error);
    throw error;
  }
};

/**
 * 시장 경보 조회
 * @returns {Promise<Array>} 경보 정보 배열
 */
export const getMarketWarnings = async () => {
  try {
    const data = await publicApi.get(PUBLIC_API.MARKET_WARNINGS);
    return data;
  } catch (error) {
    console.error('시장 경보 조회 실패:', error);
    throw error;
  }
};

/**
 * KRW 마켓만 필터링
 * @param {Array} markets - 마켓 정보 배열
 * @returns {Array} KRW 마켓 배열
 */
export const filterKRWMarkets = (markets) => {
  return markets.filter(market => market.market.startsWith('KRW-'));
};

/**
 * 마켓 검색
 * @param {Array} markets - 마켓 정보 배열
 * @param {string} keyword - 검색 키워드
 * @returns {Array} 검색 결과 배열
 */
export const searchMarkets = (markets, keyword) => {
  if (!keyword) return markets;

  const lowerKeyword = keyword.toLowerCase();
  return markets.filter(market =>
    market.korean_name.toLowerCase().includes(lowerKeyword) ||
    market.english_name.toLowerCase().includes(lowerKeyword) ||
    market.market.toLowerCase().includes(lowerKeyword)
  );
};
