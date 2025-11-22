// Bithumb API Base URLs
export const BASE_URL = 'https://api.bithumb.com';

// Public API Endpoints
export const PUBLIC_API = {
  // Market
  MARKET_ALL: '/v1/market/all',

  // Candles
  CANDLE_MINUTES: '/v1/candles/minutes',
  CANDLE_DAYS: '/v1/candles/days',
  CANDLE_WEEKS: '/v1/candles/weeks',
  CANDLE_MONTHS: '/v1/candles/months',

  // Trades
  TRADES_TICKS: '/v1/trades/ticks',

  // Ticker
  TICKER: '/v1/ticker',

  // Orderbook
  ORDERBOOK: '/v1/orderbook',

  // Market Warnings
  MARKET_WARNINGS: '/v1/market-warnings',
};

// Private API Endpoints
export const PRIVATE_API = {
  // Account
  ACCOUNTS: '/v1/accounts',
  ACCOUNTS_BALANCE: '/v1/accounts/balance',

  // Orders
  ORDER: '/v1/order',
  ORDERS: '/v1/orders',
  ORDERS_CHANCE: '/v1/orders/chance',
  ORDER_CANCEL: '/v1/order',

  // Withdrawals
  WITHDRAWS: '/v1/withdraws',
  WITHDRAWS_COIN: '/v1/withdraws/coin',
  WITHDRAWS_KRW: '/v1/withdraws/krw',
  WITHDRAW: '/v1/withdraw',
  WITHDRAW_CHANCE: '/v1/withdraws/chance',
  WITHDRAW_COIN: '/v1/withdraws/coin',
  WITHDRAW_KRW: '/v1/withdraws/krw',

  // Deposits
  DEPOSITS: '/v1/deposits',
  DEPOSITS_COIN: '/v1/deposits/coin',
  DEPOSITS_KRW: '/v1/deposits/krw',
  DEPOSIT: '/v1/deposit',
  DEPOSIT_GENERATE_COIN_ADDRESS: '/v1/deposits/generate_coin_address',
  DEPOSIT_COIN_ADDRESSES: '/v1/deposits/coin_addresses',
  DEPOSIT_COIN_ADDRESS: '/v1/deposits/coin_address',
  DEPOSIT_KRW: '/v1/deposits/krw',

  // Account Info
  API_KEYS: '/v1/api_keys',
  WALLET_STATUS: '/v1/status/wallet',
};

// Candle time units
export const CANDLE_UNITS = {
  MINUTE_1: 1,
  MINUTE_3: 3,
  MINUTE_5: 5,
  MINUTE_10: 10,
  MINUTE_15: 15,
  MINUTE_30: 30,
  MINUTE_60: 60,
  MINUTE_240: 240,
};

// Order types
export const ORDER_TYPES = {
  LIMIT: 'limit',   // 지정가
  MARKET: 'market', // 시장가
};

// Order sides
export const ORDER_SIDES = {
  BID: 'bid',   // 매수
  ASK: 'ask',   // 매도
};

// Order states
export const ORDER_STATES = {
  WAIT: 'wait',       // 체결 대기
  WATCH: 'watch',     // 예약주문 대기
  DONE: 'done',       // 전체 체결 완료
  CANCEL: 'cancel',   // 주문 취소
};

// Change types
export const CHANGE_TYPES = {
  EVEN: 'EVEN',  // 보합
  RISE: 'RISE',  // 상승
  FALL: 'FALL',  // 하락
};

// Market warning types
export const MARKET_WARNINGS = {
  NONE: 'NONE',
  CAUTION: 'CAUTION',
};
