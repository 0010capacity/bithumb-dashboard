# Bithumb API Documentation

## Table of Contents

- [Public API](#public-api)
  - [Market](#market)
  - [Candles](#candles)
  - [Trades](#trades)
  - [Ticker](#ticker)
  - [Orderbook](#orderbook)
  - [Market Warnings](#market-warnings)
- [Private API](#private-api)
  - [Account](#account)
  - [Orders](#orders)
  - [Withdrawals](#withdrawals)
  - [Deposits](#deposits)
  - [API Keys](#api-keys)

---

# Public API

## Market

### 마켓 코드 조회

조회: 빗썸에서 거래 가능한 마켓과 가상자산 정보를 조회합니다.

**Endpoint:** `GET /v1/market/all`

**Query Parameters:**

| 파라미터 | 타입 | 기본값 | 설명 |
|---------|------|-------|------|
| `isDetails` | boolean | false | 유의종목 필드와 같은 상세 정보 노출 여부 (선택) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 빗썸에서 제공중인 시장 정보 | String |
| `korean_name` | 거래 대상 디지털 자산 한글명 | String |
| `english_name` | 거래 대상 디지털 자산 영문명 | String |
| `market_warning` | 유의 종목 여부 (`NONE`, `CAUTION`) | String |

---

## Candles

캔들 데이터는 시간 단위별로 조회 가능합니다. 각 요청마다 최대 200개의 캔들을 조회할 수 있습니다.

### 분 캔들 조회

**Endpoint:** `GET /v1/candles/minutes/{unit}`

**Path Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `unit` | integer | 분 단위 (가능한 값: 1, 3, 5, 10, 15, 30, 60, 240) |

**Query Parameters:**

| 파라미터 | 타입 | 기본값 | 설명 |
|---------|------|-------|------|
| `market` | string | - | 마켓 코드 (예: `KRW-BTC`) |
| `to` | string | - | 마지막 캔들 시각 (ISO8061 포맷, KST 기준). 비워서 요청시 가장 최근 캔들 |
| `count` | integer | 1 | 캔들 개수 (최대 200개) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓명 | String |
| `candle_date_time_utc` | 캔들 기준 시각(UTC) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `candle_date_time_kst` | 캔들 기준 시각(KST) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `opening_price` | 시가 | Double |
| `high_price` | 고가 | Double |
| `low_price` | 저가 | Double |
| `trade_price` | 종가 | Double |
| `timestamp` | 캔들 종료 시각(KST 기준) Unix Timestamp | Long |
| `candle_acc_trade_price` | 누적 거래 금액 | Double |
| `candle_acc_trade_volume` | 누적 거래량 | Double |
| `unit` | 분 단위(유닛) | Integer |

---

### 일 캔들 조회

**Endpoint:** `GET /v1/candles/days`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `to` | string | 마지막 캔들 시각 (ISO8061 포맷, KST 기준). 비워서 요청시 가장 최근 캔들 |
| `count` | integer | 캔들 개수 (최대 200개, 기본값 1) |
| `convertingPriceUnit` | string | 종가 환산 화폐 단위 (예: `KRW`). 생략 가능 |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓명 | String |
| `candle_date_time_utc` | 캔들 기준 시각(UTC) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `candle_date_time_kst` | 캔들 기준 시각(KST) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `opening_price` | 시가 | Double |
| `high_price` | 고가 | Double |
| `low_price` | 저가 | Double |
| `trade_price` | 종가 | Double |
| `timestamp` | 캔들 종료 시각(KST 기준) Unix Timestamp | Long |
| `candle_acc_trade_price` | 누적 거래 금액 | Double |
| `candle_acc_trade_volume` | 누적 거래량 | Double |
| `prev_closing_price` | 전일 종가(UTC 0시 기준) | Double |
| `change_price` | 전일 종가 대비 변화 금액 | Double |
| `change_rate` | 전일 종가 대비 변화율 | Double |
| `converted_trade_price` | 종가 환산 화폐 단위로 환산된 가격 (파라미터 미제공시 미반환) | Double |

**주의:** `convertingPriceUnit` 파라미터는 원화 마켓이 아닌 다른 마켓(예: BTC, USDT)의 일봉 요청시 사용되며, 현재는 `KRW`로의 변환만 지원합니다.

---

### 주 캔들 조회

**Endpoint:** `GET /v1/candles/weeks`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `to` | string | 마지막 캔들 시각 (ISO8061 포맷, KST 기준). 비워서 요청시 가장 최근 캔들 |
| `count` | integer | 캔들 개수 (최대 200개, 기본값 1) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓명 | String |
| `candle_date_time_utc` | 캔들 기준 시각(UTC) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `candle_date_time_kst` | 캔들 기준 시각(KST) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `opening_price` | 시가 | Double |
| `high_price` | 고가 | Double |
| `low_price` | 저가 | Double |
| `trade_price` | 종가 | Double |
| `timestamp` | 캔들 종료 시각(KST 기준) Unix Timestamp | Long |
| `candle_acc_trade_price` | 누적 거래 금액 | Double |
| `candle_acc_trade_volume` | 누적 거래량 | Double |
| `first_day_of_period` | 캔들 기간의 가장 첫 날 | String |

---

### 월 캔들 조회

**Endpoint:** `GET /v1/candles/months`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `to` | string | 마지막 캔들 시각 (ISO8061 포맷, KST 기준). 비워서 요청시 가장 최근 캔들 |
| `count` | integer | 캔들 개수 (최대 200개, 기본값 1) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓명 | String |
| `candle_date_time_utc` | 캔들 기준 시각(UTC) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `candle_date_time_kst` | 캔들 기준 시각(KST) `yyyy-MM-dd'T'HH:mm:ss` | String |
| `opening_price` | 시가 | Double |
| `high_price` | 고가 | Double |
| `low_price` | 저가 | Double |
| `trade_price` | 종가 | Double |
| `timestamp` | 캔들 종료 시각(KST 기준) Unix Timestamp | Long |
| `candle_acc_trade_price` | 누적 거래 금액 | Double |
| `candle_acc_trade_volume` | 누적 거래량 | Double |
| `first_day_of_period` | 캔들 기간의 가장 첫 날 | String |

---

## Trades

### 최근 체결 내역 조회

**Endpoint:** `GET /v1/trades/ticks`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `to` | string | 마지막 체결 시각 (형식: `HHmmss` 또는 `HH:mm:ss`). 비워서 요청시 최근 데이터 |
| `count` | integer | 체결 개수 (1~500, 기본값 1) |
| `cursor` | string | 페이지네이션 커서 (sequentialId) |
| `daysAgo` | integer | 최근 체결 날짜 기준 7일 이내의 이전 데이터 조회 (범위: 1~7) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓 구분 코드 | String |
| `trade_date_utc` | 체결 일자(UTC) `yyyy-MM-dd` | String |
| `trade_time_utc` | 체결 시각(UTC) `HH:mm:ss` | String |
| `timestamp` | 체결 타임스탐프 Unix Timestamp | Long |
| `trade_price` | 체결 가격 | Double |
| `trade_volume` | 체결량 | Double |
| `prev_closing_price` | 전일 종가(UTC 0시 기준) | Double |
| `change_price` | 변화량 | Double |
| `ask_bid` | 매도/매수 (ASK 또는 BID) | String |
| `sequential_id` | 체결 번호(Unique) | Long |

**주의:** `sequential_id` 필드는 체결의 유일성을 판단하기 위한 근거이나 체결 순서를 보장하지 않습니다.

---

## Ticker

### 현재가 정보 조회

**Endpoint:** `GET /v1/ticker`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `markets` | string | 쉼표로 구분되는 마켓 코드 (예: `KRW-BTC,BTC-ETH`) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 종목 구분 코드 | String |
| `trade_date` | 최근 거래 일자(UTC) `yyyyMMdd` | String |
| `trade_time` | 최근 거래 시각(UTC) `HHmmss` | String |
| `trade_date_kst` | 최근 거래 일자(KST) `yyyyMMdd` | String |
| `trade_time_kst` | 최근 거래 시각(KST) `HHmmss` | String |
| `trade_timestamp` | 최근 거래 일시(UTC) Unix Timestamp | Long |
| `opening_price` | 시가 | Double |
| `high_price` | 고가 | Double |
| `low_price` | 저가 | Double |
| `trade_price` | 종가(현재가) | Double |
| `prev_closing_price` | 전일 종가(KST 0시 기준) | Double |
| `change` | 등락 상태 (EVEN, RISE, FALL) | String |
| `change_price` | 변화액의 절대값 | Double |
| `change_rate` | 변화율의 절대값 | Double |
| `signed_change_price` | 부호가 있는 변화액 | Double |
| `signed_change_rate` | 부호가 있는 변화율 | Double |
| `trade_volume` | 가장 최근 거래량 | Double |
| `acc_trade_price` | 누적 거래대금(KST 0시 기준) | Double |
| `acc_trade_price_24h` | 24시간 누적 거래대금 | Double |
| `acc_trade_volume` | 누적 거래량(KST 0시 기준) | Double |
| `acc_trade_volume_24h` | 24시간 누적 거래량 | Double |
| `highest_52_week_price` | 52주 신고가 | Double |
| `highest_52_week_date` | 52주 신고가 달성일 `yyyy-MM-dd` | String |
| `lowest_52_week_price` | 52주 신저가 | Double |
| `lowest_52_week_date` | 52주 신저가 달성일 `yyyy-MM-dd` | String |
| `timestamp` | 타임스탬프 | Long |

**주의:** `change`, `change_price`, `change_rate`, `signed_change_price`, `signed_change_rate` 필드는 전일종가의 대비 값입니다.

---

## Orderbook

### 호가 정보 조회

**Endpoint:** `GET /v1/orderbook`

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `markets` | array | 마켓 코드 목록 (예: `KRW-BTC,BTC-ETH`) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 마켓 코드 | String |
| `timestamp` | 호가 생성 시각 Unix Timestamp | Long |
| `total_ask_size` | 호가 매도 총 잔량 | Double |
| `total_bid_size` | 호가 매수 총 잔량 | Double |
| `orderbook_units` | 호가 정보 배열 | List of Objects |

**orderbook_units 내부 구조:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `ask_price` | 매도호가 | Double |
| `bid_price` | 매수호가 | Double |
| `ask_size` | 매도 잔량 | Double |
| `bid_size` | 매수 잔량 | Double |

**주의:** `orderbook_units` 리스트에는 기본적으로 15호가 정보를 포함하나, 단일 마켓 코드만 입력시 30호가까지의 정보를 제공합니다.

---

## Market Warnings

### 경보제 조회

**Endpoint:** `GET /v1/market/virtual_asset_warning`

위험 종목 및 경보 상황을 조회합니다.

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `market` | 빗썸에서 제공중인 시장 정보 | String |
| `warning_type` | 경보 유형 | String |
| `end_date` | 가상 자산 경보 종료일시(KST 기준) `yyyy-MM-dd HH:mm:ss` | String |

**경보 유형:**
- `PRICE_SUDDEN_FLUCTUATION`: 가격 급등락
- `TRADING_VOLUME_SUDDEN_FLUCTUATION`: 거래량 급등
- `DEPOSIT_AMOUNT_SUDDEN_FLUCTUATION`: 입금량 급등
- `PRICE_DIFFERENCE_HIGH`: 가격 차이
- `SPECIFIC_ACCOUNT_HIGH_TRANSACTION`: 소수계좌 거래 집중
- `EXCHANGE_TRADING_CONCENTRATION`: 거래소 거래 집중

---

# Private API

인증이 필요한 API입니다. Authorization 헤더에 액세스 토큰을 포함해야 합니다.

---

## Account

### 전체 계좌 조회

**Endpoint:** `GET /v1/accounts`

보유 중인 모든 자산 정보를 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `currency` | 화폐를 의미하는 영문 대문자 코드 | String |
| `balance` | 주문가능 금액/수량 | NumberString |
| `locked` | 주문 중 묶여있는 금액/수량 | NumberString |
| `avg_buy_price` | 매수평균가 | NumberString |
| `avg_buy_price_modified` | 매수평균가 수정 여부 | Boolean |
| `unit_currency` | 평단가 기준 화폐 | String |

---

### 주문 가능 정보 조회

**Endpoint:** `GET /v1/orders/chance`

특정 마켓에서 주문 가능 수량 및 금액을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `bid_fee` | 매수 수수료 비율 | NumberString |
| `ask_fee` | 매도 수수료 비율 | NumberString |
| `market` | 마켓 정보 | Object |
| `bid_account` | 매수 계좌 정보 | Object |
| `ask_account` | 매도 계좌 정보 | Object |

---

## Orders

### 개별 주문 조회

**Endpoint:** `GET /v1/orders/{uuid}`

UUID로 특정 주문을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Path Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `uuid` | string | 주문 UUID |

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `identifier` | string | 주문 조회 대상 마켓 또는 identifier (선택) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `uuid` | 주문 UUID | String |
| `side` | 주문 방향 (bid 또는 ask) | String |
| `ord_type` | 주문 타입 (limit, price, market) | String |
| `price` | 주문 가격 | NumberString |
| `state` | 주문 상태 | String |
| `market` | 마켓 코드 | String |
| `created_at` | 주문 생성 시각 ISO8061 형식 | String |
| `volume` | 주문 수량 | NumberString |
| `remaining_volume` | 남은 주문 수량 | NumberString |
| `reserved_fee` | 수수료로 예약된 금액 | NumberString |
| `remaining_fee` | 남은 수수료 | NumberString |
| `paid_fee` | 지불한 수수료 | NumberString |
| `locked` | 잠금 수량 | NumberString |
| `executed_volume` | 체결 수량 | NumberString |
| `trades_count` | 체결 횟수 | Integer |
| `avg_price` | 평균 체결 가격 | NumberString |
| `trades` | 체결 상세 정보 | Array of Objects |

---

### 주문 리스트 조회

**Endpoint:** `GET /v1/orders`

여러 주문을 조건에 따라 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `state` | string | 주문 상태 (wait, done, cancel 등) |
| `page` | integer | 페이지 번호 (기본값 1) |
| `order_by` | string | 정렬 기준 (desc, asc, 기본값 desc) |

**Response:**

주문 객체 배열. 각 주문은 개별 주문 조회 응답과 동일한 구조를 가집니다.

---

### 주문 취소 요청

**Endpoint:** `DELETE /v1/orders/{uuid}`

주문을 취소합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Path Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `uuid` | string | 주문 UUID |

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `identifier` | string | 주문 조회 대상 마켓 또는 identifier (선택) |

**Response:**

취소된 주문 정보 (개별 주문 조회 응답 형식)

**주의:** 부분 체결된 주문을 취소하면 남은 주문량이 취소됩니다.

---

### 주문하기

**Endpoint:** `POST /v1/orders`

새로운 주문을 생성합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Request Body:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `market` | string | 마켓 코드 (예: `KRW-BTC`) |
| `side` | string | 주문 방향 (bid: 매수, ask: 매도) |
| `volume` | string (number) | 주문 수량 |
| `price` | string (number) | 주문 가격 (시장가 주문시 필수 아님) |
| `ord_type` | string | 주문 타입 (limit: 지정가, price: 시장가-금액, market: 시장가-수량) |
| `time_in_force` | string | 주문 유효기간 (ioc, fok 등, 선택) |

**Response:**

생성된 주문 정보 (개별 주문 조회 응답 형식)

**안내사항:**
- 지정가 주문: `price`와 `volume` 모두 필수
- 시장가 주문(금액): `price` 필수, `volume` 불필요
- 시장가 주문(수량): `volume` 필수, `price` 불필요

---

## Withdrawals

### 코인 출금 리스트 조회

**Endpoint:** `GET /v1/withdrawals/coin`

가상자산 출금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (선택) |
| `state` | string | 출금 상태 (submitted, processing, done, failed, cancelled) |
| `limit` | integer | 조회 개수 (기본값 100, 최대 100) |
| `txid` | string | 거래 ID (선택) |

**Response:**

출금 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `type` | 타입 (withdraw) | String |
| `uuid` | 출금 UUID | String |
| `currency` | 화폐 코드 | String |
| `txid` | 거래 ID | String |
| `address` | 출금 주소 | String |
| `addressTag` | 출금 주소 태그 (해당시) | String |
| `amount` | 출금 수량 | NumberString |
| `fee` | 출금 수수료 | NumberString |
| `state` | 출금 상태 | String |
| `createdAt` | 출금 신청 일시 ISO8061 형식 | String |
| `completedAt` | 출금 완료 일시 ISO8061 형식 | String |

---

### 원화 출금 리스트 조회

**Endpoint:** `GET /v1/withdrawals/krw`

원화 출금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `state` | string | 출금 상태 (submitted, processing, done, failed, cancelled) |
| `limit` | integer | 조회 개수 (기본값 100, 최대 100) |
| `txid` | string | 거래 ID (선택) |

**Response:**

원화 출금 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `type` | 타입 (withdraw) | String |
| `uuid` | 출금 UUID | String |
| `currency` | 화폐 (KRW) | String |
| `txid` | 거래 ID | String |
| `amount` | 출금 금액 | NumberString |
| `fee` | 수수료 | NumberString |
| `state` | 출금 상태 | String |
| `createdAt` | 출금 신청 일시 ISO8061 형식 | String |
| `completedAt` | 출금 완료 일시 ISO8061 형식 | String |

---

### 개별 출금 조회

**Endpoint:** `GET /v1/withdrawals/{uuid}`

특정 출금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Path Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `uuid` | string | 출금 UUID |

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `txid` | string | 거래 ID (선택) |
| `currency` | string | 화폐 코드 (선택) |

**Response:**

출금 정보 객체

---

### 출금 가능 정보 조회

**Endpoint:** `GET /v1/withdrawals/chance`

특정 화폐의 출금 가능 정보를 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (예: `BTC`, `KRW`) |

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `withdraw_limit` | 출금 제한 금액/수량 | Object |
| `withdraw_account` | 출금 계좌 정보 | Object |

---

### 가상자산 출금하기

**Endpoint:** `POST /v1/withdrawals/coin`

가상자산을 출금합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Request Body:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (예: `BTC`) |
| `address` | string | 출금 주소 |
| `addressTag` | string | 출금 주소 태그 (필요시) |
| `amount` | string | 출금 수량 |
| `transaction_type` | string | 거래 타입 (default: 기본) |

**Response:**

생성된 출금 요청 정보

---

### 원화 출금하기

**Endpoint:** `POST /v1/withdrawals/krw`

원화를 출금합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Request Body:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `amount` | string | 출금 금액 |

**Response:**

생성된 원화 출금 요청 정보

---

### 출금 허용 주고 리스트 조회

**Endpoint:** `GET /v1/withdrawals/addresses`

출금이 허용된 주소 목록을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Response:**

허용된 주소 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `currency` | 화폐 코드 | String |
| `address` | 주소 | String |
| `label` | 주소 라벨 | String |
| `addressTag` | 주소 태그 (필요시) | String |

---

## Deposits

### 코인 입금 리스트 조회

**Endpoint:** `GET /v1/deposits/coin`

가상자산 입금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (선택) |
| `state` | string | 입금 상태 (submitting, submitted, almost_done, done, failed, cancelled) |
| `limit` | integer | 조회 개수 (기본값 100, 최대 100) |
| `txid` | string | 거래 ID (선택) |

**Response:**

입금 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `type` | 타입 (deposit) | String |
| `uuid` | 입금 UUID | String |
| `currency` | 화폐 코드 | String |
| `txid` | 거래 ID | String |
| `address` | 입금 주소 | String |
| `addressTag` | 입금 주소 태그 (해당시) | String |
| `amount` | 입금 수량 | NumberString |
| `fee` | 입금 수수료 | NumberString |
| `state` | 입금 상태 | String |
| `createdAt` | 입금 신청 일시 ISO8061 형식 | String |
| `confirmedAt` | 입금 확인 일시 ISO8061 형식 | String |

---

### 원화 입금 리스트 조회

**Endpoint:** `GET /v1/deposits/krw`

원화 입금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `state` | string | 입금 상태 (submitting, submitted, almost_done, done, failed, cancelled) |
| `limit` | integer | 조회 개수 (기본값 100, 최대 100) |
| `txid` | string | 거래 ID (선택) |

**Response:**

원화 입금 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `type` | 타입 (deposit) | String |
| `uuid` | 입금 UUID | String |
| `currency` | 화폐 (KRW) | String |
| `txid` | 거래 ID | String |
| `amount` | 입금 금액 | NumberString |
| `fee` | 수수료 | NumberString |
| `state` | 입금 상태 | String |
| `createdAt` | 입금 신청 일시 ISO8061 형식 | String |
| `confirmedAt` | 입금 확인 일시 ISO8061 형식 | String |

---

### 개별 입금 조회

**Endpoint:** `GET /v1/deposits/{uuid}`

특정 입금 내역을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Path Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `uuid` | string | 입금 UUID |

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `txid` | string | 거래 ID (선택) |
| `currency` | string | 화폐 코드 (선택) |

**Response:**

입금 정보 객체

---

### 입금 주소 생성 요청

**Endpoint:** `POST /v1/deposits/generate_coin_address`

특정 화폐의 입금 주소를 생성합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Request Body:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (예: `BTC`, `ETH`) |

**Response:**

생성된 입금 주소 정보

| 필드 | 설명 | 타입 |
|------|------|------|
| `currency` | 화폐 코드 | String |
| `address` | 입금 주소 | String |
| `addressTag` | 입금 주소 태그 (필요시) | String |
| `createdAt` | 생성 일시 ISO8061 형식 | String |

---

### 전체 입금 주소 조회

**Endpoint:** `GET /v1/deposits/coin_addresses`

모든 입금 주소를 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Response:**

입금 주소 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `currency` | 화폐 코드 | String |
| `address` | 입금 주소 | String |
| `addressTag` | 입금 주소 태그 (필요시) | String |
| `createdAt` | 생성 일시 ISO8061 형식 | String |

---

### 개별 입금 주소 조회

**Endpoint:** `GET /v1/deposits/coin_address`

특정 화폐의 입금 주소를 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Query Parameters:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `currency` | string | 화폐 코드 (예: `BTC`, `ETH`) |

**Response:**

입금 주소 정보 객체

---

### 원화 입금하기

**Endpoint:** `POST /v1/deposits/krw`

원화 입금을 신청합니다. 일반적으로 계좌이체를 통해 수행됩니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Request Body:**

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `amount` | string | 입금 금액 |

**Response:**

생성된 원화 입금 요청 정보

---

## Account Info

### 입출금 현황

**Endpoint:** `GET /v1/status/wallet`

입출금 서비스 현황을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Response:**

| 필드 | 설명 | 타입 |
|------|------|------|
| `wallet_status` | 지갑 상태 | Object |

**wallet_status 구조:**

| 필드 | 설명 | 값 |
|------|------|-----|
| `{currency}_wallet` | 화폐별 지갑 상태 | normal, closed 등 |

---

### API 키 리스트 조회

**Endpoint:** `GET /v1/api_keys`

등록된 API 키 목록을 조회합니다.

**Headers:**
- `Authorization` (required): 액세스 토큰

**Response:**

API 키 정보 배열

| 필드 | 설명 | 타입 |
|------|------|------|
| `access_key` | API 액세스 키 (일부 마스킹됨) | String |
| `expire_at` | 만료 예정일 ISO8061 형식 | String |
| `nonce_enabled` | Nonce 사용 여부 | Boolean |

---

## Notes

### 시간 포맷

- **ISO8061**: `yyyy-MM-dd HH:mm:ss` 또는 `yyyy-MM-ddTHH:mm:ss`
- **Unix Timestamp**: 밀리초 단위의 정수
- **시간 기준**: 특별히 명시되지 않으면 KST (한국 표준시) 기준

### 수수료 및 제한

- API 호출에는 요청 제한이 있습니다. 공식 문서를 참고하세요.
- 모든 거래 및 출입금에는 수수료가 발생합니다.

### 인증

- Private API 사용시 HTTP Authorization 헤더에 액세스 토큰을 포함해야 합니다.
- 토큰은 API 키 관리 페이지에서 생성할 수 있습니다.
