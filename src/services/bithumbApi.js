import axios from 'axios';
import { BASE_URL } from '../constants/endpoints';
import { handleApiError } from '../utils/apiHelpers';

/**
 * Bithumb API 클라이언트
 * Public API와 Private API 호출을 위한 기본 설정
 */

// Axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    // 요청 전 처리 (예: 로깅)
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => {
    // 응답 성공 처리
    console.log(`[API Response] ${response.config.url} - Status: ${response.status}`);
    return response;
  },
  (error) => {
    // 응답 에러 처리
    const errorInfo = handleApiError(error);
    console.error(`[API Error] ${error.config?.url}`, errorInfo);
    return Promise.reject(errorInfo);
  }
);

/**
 * Public API 호출 함수
 */
export const publicApi = {
  /**
   * GET 요청
   * @param {string} endpoint - API 엔드포인트
   * @param {object} params - 쿼리 파라미터
   * @returns {Promise} API 응답 데이터
   */
  get: async (endpoint, params = {}) => {
    try {
      const response = await apiClient.get(endpoint, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

/**
 * Private API 호출 함수
 * Authorization 헤더가 필요한 요청
 */
export const privateApi = {
  /**
   * GET 요청 (인증 필요)
   * @param {string} endpoint - API 엔드포인트
   * @param {string} accessKey - Access Key
   * @param {string} secretKey - Secret Key
   * @param {object} params - 쿼리 파라미터
   * @returns {Promise} API 응답 데이터
   */
  get: async (endpoint, accessKey, secretKey, params = {}) => {
    try {
      const token = generateAuthToken(accessKey, secretKey, 'GET', endpoint, params);
      const response = await apiClient.get(endpoint, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * POST 요청 (인증 필요)
   * @param {string} endpoint - API 엔드포인트
   * @param {string} accessKey - Access Key
   * @param {string} secretKey - Secret Key
   * @param {object} data - 요청 바디 데이터
   * @returns {Promise} API 응답 데이터
   */
  post: async (endpoint, accessKey, secretKey, data = {}) => {
    try {
      const token = generateAuthToken(accessKey, secretKey, 'POST', endpoint, data);
      const response = await apiClient.post(endpoint, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * DELETE 요청 (인증 필요)
   * @param {string} endpoint - API 엔드포인트
   * @param {string} accessKey - Access Key
   * @param {string} secretKey - Secret Key
   * @param {object} params - 쿼리 파라미터
   * @returns {Promise} API 응답 데이터
   */
  delete: async (endpoint, accessKey, secretKey, params = {}) => {
    try {
      const token = generateAuthToken(accessKey, secretKey, 'DELETE', endpoint, params);
      const response = await apiClient.delete(endpoint, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

/**
 * 인증 토큰 생성
 * 실제 Bithumb API 인증 방식에 맞게 구현해야 함
 *
 * @param {string} accessKey - Access Key
 * @param {string} secretKey - Secret Key
 * @param {string} method - HTTP 메서드
 * @param {string} endpoint - API 엔드포인트
 * @param {object} data - 요청 데이터
 * @returns {string} 인증 토큰
 */
const generateAuthToken = (accessKey, secretKey, method, endpoint, data) => {
  // TODO: Bithumb API 문서에 맞는 실제 인증 로직 구현
  // 현재는 임시로 accessKey만 반환
  // JWT 서명 또는 HMAC 서명이 필요할 수 있음

  // 예시: JWT 토큰 생성 (실제 구현은 Bithumb API 문서 참조)
  // const payload = {
  //   access_key: accessKey,
  //   nonce: Date.now(),
  // };
  // const token = sign(payload, secretKey);

  return accessKey;
};

/**
 * API 키 유효성 검증
 * @param {string} accessKey - Access Key
 * @param {string} secretKey - Secret Key
 * @returns {Promise<boolean>} 유효성 여부
 */
export const validateApiKeys = async (accessKey, secretKey) => {
  try {
    // 계좌 조회 API를 호출하여 키 유효성 확인
    await privateApi.get('/v1/accounts', accessKey, secretKey);
    return true;
  } catch (error) {
    return false;
  }
};

export default apiClient;
