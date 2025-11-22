import { privateApi } from "./bithumbApi";
import { PRIVATE_API } from "../constants/endpoints";
import { getApiKeys } from "../utils/apiHelpers";

/**
 * Private API 함수들
 * 인증이 필요한 계좌, 주문, 입출금 관련 API
 */

/**
 * 전체 계좌 조회
 * @returns {Promise<Array>} 계좌 정보 배열
 */
export const getAccounts = async () => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    console.log(
      `[getAccounts] Access Key: ${accessKey.substring(0, 5)}***, Secret Key Length: ${secretKey.length}`,
    );

    const data = await privateApi.get(
      PRIVATE_API.ACCOUNTS,
      accessKey,
      secretKey,
    );
    return data;
  } catch (error) {
    console.error("계좌 조회 실패:", error);
    throw error;
  }
};

/**
 * 주문 가능 정보 조회
 * @param {string} market - 마켓 코드
 * @returns {Promise<Object>} 주문 가능 정보
 */
export const getOrdersChance = async (market) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const data = await privateApi.get(
      PRIVATE_API.ORDERS_CHANCE,
      accessKey,
      secretKey,
      { market },
    );
    return data;
  } catch (error) {
    console.error("주문 가능 정보 조회 실패:", error);
    throw error;
  }
};

/**
 * 개별 주문 조회
 * @param {string} uuid - 주문 UUID
 * @returns {Promise<Object>} 주문 정보
 */
export const getOrder = async (uuid) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    // 개별 주문 조회는 GET /v1/orders/{uuid} 형식
    const endpoint = `${PRIVATE_API.ORDERS}/${uuid}`;
    const data = await privateApi.get(endpoint, accessKey, secretKey);
    return data;
  } catch (error) {
    console.error("주문 조회 실패:", error);
    throw error;
  }
};

/**
 * 주문 리스트 조회
 * @param {Object} options - 조회 옵션
 * @returns {Promise<Array>} 주문 정보 배열
 */
export const getOrders = async (options = {}) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    console.log(
      `[getOrders] Access Key: ${accessKey.substring(0, 5)}***, Secret Key Length: ${secretKey.length}`,
    );

    const {
      market,
      state = "wait", // wait, watch, done, cancel
      states,
      uuids,
      identifiers,
      page = 1,
      limit = 100,
      order_by = "desc", // asc, desc
    } = options;

    const params = {
      page,
      limit,
      order_by,
    };

    if (market) params.market = market;
    if (state) params.state = state;
    if (states) params.states = states;
    if (uuids) params.uuids = uuids;
    if (identifiers) params.identifiers = identifiers;

    console.log(`[getOrders] Params:`, params);

    const data = await privateApi.get(
      PRIVATE_API.ORDERS,
      accessKey,
      secretKey,
      params,
    );
    return data;
  } catch (error) {
    console.error("주문 리스트 조회 실패:", error);
    throw error;
  }
};

/**
 * 주문하기
 * @param {Object} orderParams - 주문 파라미터
 * @returns {Promise<Object>} 주문 결과
 */
export const createOrder = async (orderParams) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const {
      market, // 필수: 마켓 코드
      side, // 필수: 주문 종류 (bid: 매수, ask: 매도)
      ord_type, // 필수: 주문 타입 (limit: 지정가, market: 시장가)
      volume, // 주문량 (지정가, 시장가 매도 시 필수)
      price, // 주문 가격 (지정가 시 필수)
      identifier, // 조회용 사용자 지정값
    } = orderParams;

    // 필수 파라미터 검증
    if (!market || !side || !ord_type) {
      throw new Error("필수 파라미터가 누락되었습니다.");
    }

    // 지정가 주문 검증
    if (ord_type === "limit" && (!price || !volume)) {
      throw new Error("지정가 주문은 가격과 수량이 필요합니다.");
    }

    // 시장가 매수 주문 검증 (ord_type: "price")
    if (ord_type === "price" && side === "bid" && !price) {
      throw new Error("시장가 매수 주문은 매수 금액이 필요합니다.");
    }

    // 시장가 매도 주문 검증 (ord_type: "market")
    if (ord_type === "market" && side === "ask" && !volume) {
      throw new Error("시장가 매도 주문은 매도 수량이 필요합니다.");
    }

    // 공식 문서 순서대로 파라미터 재구성 (market, side, volume, price, ord_type)
    const orderedParams = {
      market,
      side,
      ...(volume !== undefined && { volume: String(volume) }),
      ...(price !== undefined && { price: String(price) }),
      ord_type,
      ...(identifier && { identifier }),
    };

    console.log("[createOrder] Ordered Params:", orderedParams);

    const data = await privateApi.post(
      PRIVATE_API.ORDERS,
      accessKey,
      secretKey,
      orderedParams,
    );
    return data;
  } catch (error) {
    console.error("주문 실패:", error);
    throw error;
  }
};

/**
 * 주문 취소
 * @param {string} uuid - 주문 UUID
 * @returns {Promise<Object>} 취소 결과
 */
export const cancelOrder = async (uuid) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    if (!uuid) {
      throw new Error("주문 UUID가 필요합니다.");
    }

    // 주문 취소는 DELETE /v1/orders/{uuid} 형식
    const endpoint = `${PRIVATE_API.ORDER_CANCEL}/${uuid}`;
    const data = await privateApi.delete(endpoint, accessKey, secretKey);
    return data;
  } catch (error) {
    console.error("주문 취소 실패:", error);
    throw error;
  }
};

/**
 * 출금 리스트 조회
 * @param {string} currency - 화폐 코드
 * @param {Object} options - 조회 옵션
 * @returns {Promise<Array>} 출금 내역 배열
 */
export const getWithdraws = async (currency, options = {}) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const {
      state,
      uuids,
      txids,
      limit = 100,
      page = 1,
      order_by = "desc",
    } = options;

    const params = {
      currency,
      limit,
      page,
      order_by,
    };

    if (state) params.state = state;
    if (uuids) params.uuids = uuids;
    if (txids) params.txids = txids;

    const data = await privateApi.get(
      PRIVATE_API.WITHDRAWS,
      accessKey,
      secretKey,
      params,
    );
    return data;
  } catch (error) {
    console.error("출금 리스트 조회 실패:", error);
    throw error;
  }
};

/**
 * 입금 리스트 조회
 * @param {string} currency - 화폐 코드
 * @param {Object} options - 조회 옵션
 * @returns {Promise<Array>} 입금 내역 배열
 */
export const getDeposits = async (currency, options = {}) => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const {
      state,
      uuids,
      txids,
      limit = 100,
      page = 1,
      order_by = "desc",
    } = options;

    const params = {
      currency,
      limit,
      page,
      order_by,
    };

    if (state) params.state = state;
    if (uuids) params.uuids = uuids;
    if (txids) params.txids = txids;

    const data = await privateApi.get(
      PRIVATE_API.DEPOSITS,
      accessKey,
      secretKey,
      params,
    );
    return data;
  } catch (error) {
    console.error("입금 리스트 조회 실패:", error);
    throw error;
  }
};

/**
 * 입출금 현황 조회
 * @returns {Promise<Object>} 입출금 현황
 */
export const getWalletStatus = async () => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const data = await privateApi.get(
      PRIVATE_API.WALLET_STATUS,
      accessKey,
      secretKey,
    );
    return data;
  } catch (error) {
    console.error("입출금 현황 조회 실패:", error);
    throw error;
  }
};

/**
 * API 키 리스트 조회
 * @returns {Promise<Array>} API 키 정보 배열
 */
export const getApiKeysList = async () => {
  try {
    const { accessKey, secretKey } = getApiKeys();
    if (!accessKey || !secretKey) {
      throw new Error("API 키가 설정되지 않았습니다.");
    }

    const data = await privateApi.get(
      PRIVATE_API.API_KEYS,
      accessKey,
      secretKey,
    );
    return data;
  } catch (error) {
    console.error("API 키 리스트 조회 실패:", error);
    throw error;
  }
};

/**
 * 특정 마켓의 잔액 계산
 * @param {Array} accounts - 계좌 정보 배열
 * @param {string} currency - 화폐 코드
 * @returns {Object} 잔액 정보
 */
export const getBalanceForCurrency = (accounts, currency) => {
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
};

/**
 * 총 자산 가치 계산 (KRW 기준)
 * @param {Array} accounts - 계좌 정보 배열
 * @param {Object} tickers - 현재가 정보 객체
 * @returns {number} 총 자산 가치
 */
export const calculateTotalAssetValue = (accounts, tickers) => {
  let totalValue = 0;

  accounts.forEach((account) => {
    const currency = account.currency;
    const balance = parseFloat(account.balance) || 0;
    const locked = parseFloat(account.locked) || 0;
    const totalAmount = balance + locked;

    if (currency === "KRW") {
      // 원화는 그대로 더함
      totalValue += totalAmount;
    } else {
      // 코인은 현재가로 환산
      const marketCode = `KRW-${currency}`;
      const ticker = tickers[marketCode];
      if (ticker && ticker.trade_price) {
        totalValue += totalAmount * ticker.trade_price;
      }
    }
  });

  return totalValue;
};

/**
 * 보유 코인 필터링 (잔액이 있는 것만)
 * @param {Array} accounts - 계좌 정보 배열
 * @returns {Array} 보유 중인 계좌 정보
 */
export const filterHoldingAccounts = (accounts) => {
  return accounts.filter((account) => {
    const balance = parseFloat(account.balance) || 0;
    const locked = parseFloat(account.locked) || 0;
    return balance + locked > 0;
  });
};
