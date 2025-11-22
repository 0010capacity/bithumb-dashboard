/**
 * API 에러를 처리하고 사용자 친화적인 메시지를 반환합니다.
 */
export const handleApiError = (error) => {
  if (error.response) {
    // 서버가 응답했지만 에러 상태 코드를 반환한 경우
    const { status, data } = error.response;

    switch (status) {
      case 400:
        return {
          message: data?.error?.message || '잘못된 요청입니다.',
          code: 'BAD_REQUEST',
        };
      case 401:
        return {
          message: 'API 키가 유효하지 않습니다. 설정을 확인해주세요.',
          code: 'UNAUTHORIZED',
        };
      case 403:
        return {
          message: '접근 권한이 없습니다.',
          code: 'FORBIDDEN',
        };
      case 404:
        return {
          message: '요청한 리소스를 찾을 수 없습니다.',
          code: 'NOT_FOUND',
        };
      case 429:
        return {
          message: 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
          code: 'RATE_LIMIT',
        };
      case 500:
      case 502:
      case 503:
        return {
          message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
          code: 'SERVER_ERROR',
        };
      default:
        return {
          message: data?.error?.message || '알 수 없는 오류가 발생했습니다.',
          code: 'UNKNOWN_ERROR',
        };
    }
  } else if (error.request) {
    // 요청은 보냈지만 응답을 받지 못한 경우
    return {
      message: '네트워크 연결을 확인해주세요.',
      code: 'NETWORK_ERROR',
    };
  } else {
    // 요청 설정 중 오류가 발생한 경우
    return {
      message: error.message || '요청 처리 중 오류가 발생했습니다.',
      code: 'REQUEST_ERROR',
    };
  }
};

/**
 * 숫자를 원화 형식으로 포맷팅합니다.
 */
export const formatKRW = (value) => {
  if (value === null || value === undefined) return '₩0';
  return `₩${Number(value).toLocaleString('ko-KR')}`;
};

/**
 * 숫자를 천 단위로 포맷팅합니다 (K, M, B).
 */
export const formatCompactNumber = (value) => {
  if (value === null || value === undefined) return '0';

  const num = Number(value);
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString('ko-KR');
};

/**
 * 변화율을 포맷팅합니다 (+ 또는 - 부호 포함).
 */
export const formatChangeRate = (value) => {
  if (value === null || value === undefined) return '0.00%';

  const num = Number(value) * 100;
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

/**
 * 변화액을 포맷팅합니다 (+ 또는 - 부호 포함).
 */
export const formatChangePrice = (value) => {
  if (value === null || value === undefined) return '₩0';

  const num = Number(value);
  const sign = num > 0 ? '+' : '';
  return `${sign}₩${Math.abs(num).toLocaleString('ko-KR')}`;
};

/**
 * 가격을 적절한 소수점 자리수로 포맷팅합니다.
 */
export const formatPrice = (value) => {
  if (value === null || value === undefined) return '0';

  const num = Number(value);

  // 가격에 따라 소수점 자리수 결정
  if (num >= 1000) {
    return num.toLocaleString('ko-KR', { maximumFractionDigits: 0 });
  } else if (num >= 1) {
    return num.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
  } else if (num >= 0.01) {
    return num.toLocaleString('ko-KR', { maximumFractionDigits: 4 });
  } else {
    return num.toLocaleString('ko-KR', { maximumFractionDigits: 8 });
  }
};

/**
 * 거래량을 포맷팅합니다.
 */
export const formatVolume = (value) => {
  if (value === null || value === undefined) return '0';

  const num = Number(value);
  return num.toLocaleString('ko-KR', { maximumFractionDigits: 4 });
};

/**
 * 타임스탬프를 날짜/시간 문자열로 변환합니다.
 */
export const formatDateTime = (timestamp) => {
  if (!timestamp) return '-';

  const date = new Date(timestamp);
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * 타임스탬프를 시간 문자열로 변환합니다.
 */
export const formatTime = (timestamp) => {
  if (!timestamp) return '-';

  const date = new Date(timestamp);
  return date.toLocaleString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * 타임스탬프를 날짜 문자열로 변환합니다.
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return '-';

  const date = new Date(timestamp);
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

/**
 * 마켓 코드를 파싱합니다 (예: KRW-BTC -> { market: 'KRW', coin: 'BTC' }).
 */
export const parseMarketCode = (marketCode) => {
  if (!marketCode) return { market: '', coin: '' };

  const [market, coin] = marketCode.split('-');
  return { market, coin };
};

/**
 * 코인 심볼을 가져옵니다 (예: KRW-BTC -> BTC).
 */
export const getCoinSymbol = (marketCode) => {
  return parseMarketCode(marketCode).coin;
};

/**
 * 변화 타입에 따른 색상을 반환합니다.
 */
export const getChangeColor = (change) => {
  if (!change) return 'text.primary';

  switch (change) {
    case 'RISE':
      return 'success.main';
    case 'FALL':
      return 'error.main';
    case 'EVEN':
    default:
      return 'text.primary';
  }
};

/**
 * 주문 상태를 한글로 변환합니다.
 */
export const getOrderStateText = (state) => {
  const states = {
    wait: '체결 대기',
    watch: '예약주문 대기',
    done: '체결 완료',
    cancel: '취소됨',
  };
  return states[state] || state;
};

/**
 * 주문 타입을 한글로 변환합니다.
 */
export const getOrderTypeText = (type) => {
  const types = {
    limit: '지정가',
    market: '시장가',
  };
  return types[type] || type;
};

/**
 * 주문 방향을 한글로 변환합니다.
 */
export const getOrderSideText = (side) => {
  const sides = {
    bid: '매수',
    ask: '매도',
  };
  return sides[side] || side;
};

/**
 * 주문 방향에 따른 색상을 반환합니다.
 */
export const getOrderSideColor = (side) => {
  return side === 'bid' ? 'success.main' : 'error.main';
};

/**
 * API 키가 설정되어 있는지 확인합니다.
 */
export const hasApiKeys = () => {
  const accessKey = localStorage.getItem('bithumb_access_key') ||
                    sessionStorage.getItem('bithumb_access_key');
  const secretKey = localStorage.getItem('bithumb_secret_key') ||
                    sessionStorage.getItem('bithumb_secret_key');

  return !!(accessKey && secretKey);
};

/**
 * 저장된 API 키를 가져옵니다.
 */
export const getApiKeys = () => {
  const accessKey = localStorage.getItem('bithumb_access_key') ||
                    sessionStorage.getItem('bithumb_access_key');
  const secretKey = localStorage.getItem('bithumb_secret_key') ||
                    sessionStorage.getItem('bithumb_secret_key');

  return { accessKey, secretKey };
};

/**
 * 배열을 청크로 나눕니다.
 */
export const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * 디바운스 함수
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * 숫자 입력을 검증합니다.
 */
export const isValidNumber = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value) && Number(value) > 0;
};

/**
 * 최소/최대 값 범위 내에 있는지 확인합니다.
 */
export const isInRange = (value, min, max) => {
  const num = Number(value);
  return num >= min && num <= max;
};
