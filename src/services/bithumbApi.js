import axios from "axios";
import { SignJWT } from "jose";
import { BASE_URL } from "../constants/endpoints";
import { handleApiError } from "../utils/apiHelpers";

/**
 * 쿼리 파라미터를 Bithumb API 순서대로 변환 (GET/DELETE 요청용)
 * Bithumb 공식 예시: market, limit, page, order_by, uuids[]
 * @param {object} params - 파라미터 객체
 * @returns {string} 순서대로 정렬된 쿼리 문자열
 */
const buildQueryString = (params) => {
  if (!params || Object.keys(params).length === 0) {
    return "";
  }

  // Bithumb API 공식 순서대로 파라미터 정렬
  const paramOrder = [
    "market",
    "state",
    "states",
    "limit",
    "page",
    "order_by",
    "uuids",
    "identifiers",
  ];

  const queryParts = [];

  // 정해진 순서대로 파라미터 추가
  for (const key of paramOrder) {
    if (key in params) {
      const value = params[key];
      if (Array.isArray(value)) {
        // 배열 파라미터 처리 (예: uuids[]=value1&uuids[]=value2)
        queryParts.push(
          value.map((v) => `${key}[]=${encodeURIComponent(v)}`).join("&"),
        );
      } else if (value !== null && value !== undefined) {
        queryParts.push(`${key}=${encodeURIComponent(value)}`);
      }
    }
  }

  // 정해진 순서에 없는 파라미터도 추가 (기타 파라미터)
  const definedKeys = new Set(paramOrder);
  for (const key of Object.keys(params).sort()) {
    if (!definedKeys.has(key)) {
      const value = params[key];
      if (Array.isArray(value)) {
        queryParts.push(
          value.map((v) => `${key}[]=${encodeURIComponent(v)}`).join("&"),
        );
      } else if (value !== null && value !== undefined) {
        queryParts.push(`${key}=${encodeURIComponent(value)}`);
      }
    }
  }

  return queryParts.join("&");
};

/**
 * POST body를 querystring으로 변환 (객체 순서 유지)
 * Node.js의 querystring.encode()와 동일하게 동작
 * @param {object} params - 파라미터 객체
 * @returns {string} querystring 형식의 문자열
 */
const encodeBodyToQueryString = (params) => {
  if (!params || Object.keys(params).length === 0) {
    return "";
  }

  const queryParts = [];

  // 객체의 키 순서를 그대로 유지
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (Array.isArray(value)) {
      queryParts.push(
        value.map((v) => `${key}[]=${encodeURIComponent(v)}`).join("&"),
      );
    } else if (value !== null && value !== undefined) {
      queryParts.push(`${key}=${encodeURIComponent(value)}`);
    }
  }

  return queryParts.join("&");
};

/**
 * UUID v4 생성 (브라우저 호환)
 * @returns {string} UUID v4 형식의 문자열
 */
const generateUUID = () => {
  return crypto.randomUUID();
};

/**
 * SHA512 해시 생성 (브라우저 호환)
 * @param {string} message - 해시할 메시지
 * @returns {Promise<string>} SHA512 해시 (hex 형식)
 */
const generateSHA512Hash = async (message) => {
  try {
    const encoder = new TextEncoder();
    const messageBuffer = encoder.encode(message);

    // Web Crypto API 사용 - SHA-512
    const hashBuffer = await crypto.subtle.digest("SHA-512", messageBuffer);

    // ArrayBuffer를 hex 문자열로 변환
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return hashHex;
  } catch (error) {
    console.error("[SHA512 Generation Error]", error.message);
    throw new Error(`SHA512 해시 생성 실패: ${error.message}`);
  }
};

/**
 * Bithumb API 클라이언트
 * Public API와 Private API 호출을 위한 기본 설정
 */

// Axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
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
  },
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => {
    // 응답 성공 처리
    console.log(
      `[API Response] ${response.config.url} - Status: ${response.status}`,
    );
    return response;
  },
  (error) => {
    // 응답 에러 처리
    const errorInfo = handleApiError(error);
    console.error(`[API Error] ${error.config?.url}`, errorInfo);
    return Promise.reject(errorInfo);
  },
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
      const token = await generateAuthToken(
        accessKey,
        secretKey,
        endpoint,
        params,
        "GET",
      );

      const queryString = buildQueryString(params);
      const url = queryString ? `${endpoint}?${queryString}` : endpoint;

      console.log(
        `[Private API GET] Endpoint: ${endpoint}, Query: ${queryString || "(없음)"}`,
      );

      const response = await apiClient.get(url, {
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
      const token = await generateAuthToken(
        accessKey,
        secretKey,
        endpoint,
        data,
        "POST",
      );

      console.log(
        `[Private API POST] Endpoint: ${endpoint}, Data: ${JSON.stringify(data)}`,
      );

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
      const token = await generateAuthToken(
        accessKey,
        secretKey,
        endpoint,
        params,
        "DELETE",
      );

      const queryString = buildQueryString(params);
      const url = queryString ? `${endpoint}?${queryString}` : endpoint;

      console.log(
        `[Private API DELETE] Endpoint: ${endpoint}, Query: ${queryString || "(없음)"}`,
      );

      const response = await apiClient.delete(url, {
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
 * 인증 토큰 생성 (JWT with HS256)
 * Bithumb API 공식 문서 예시에 맞춘 구현
 *
 * 중요: GET/DELETE 요청에는 query_hash가 필요함
 *
 * @param {string} accessKey - Access Key
 * @param {string} secretKey - Secret Key (평문 문자열)
 * @param {string} endpoint - API 엔드포인트
 * @param {object} params - 쿼리 파라미터 또는 바디 데이터
 * @param {string} method - HTTP 메서드 (GET, POST, DELETE)
 * @returns {Promise<string>} JWT 토큰
 */
const generateAuthToken = async (
  accessKey,
  secretKey,
  endpoint = "",
  params = {},
  method = "GET",
) => {
  try {
    const nonce = generateUUID();
    const timestamp = Date.now();

    // JWT 페이로드 생성
    const payload = {
      access_key: accessKey,
      nonce: nonce,
      timestamp: timestamp,
    };

    console.log(
      `[Auth Token] Method: ${method}, Endpoint: ${endpoint}, Nonce: ${nonce}`,
    );

    // GET/DELETE/POST 모든 요청에서 params가 있으면 query_hash 포함
    if (Object.keys(params).length > 0) {
      // POST 요청은 body 순서 유지, GET/DELETE는 정렬된 순서 사용
      const queryString =
        method === "POST"
          ? encodeBodyToQueryString(params)
          : buildQueryString(params);

      console.log(
        `[Auth Token] Query String for Hash (${method}): ${queryString || "(없음)"}`,
      );

      if (queryString) {
        // SHA512 해시 생성
        const queryHash = await generateSHA512Hash(queryString);
        payload.query_hash = queryHash;
        payload.query_hash_alg = "SHA512";

        console.log(
          `[Auth Token] Query Hash: ${queryHash.substring(0, 20)}...`,
        );
      }
    }

    // secretKey를 TextEncoder로 변환하여 Uint8Array 생성
    const secretKeyBuffer = new TextEncoder().encode(secretKey);

    // JWT 토큰 생성 (jose 라이브러리 사용)
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .sign(secretKeyBuffer);

    console.log(
      `[Auth Token Generated] Access Key: ${accessKey.substring(0, 5)}***, Token: ${token.substring(0, 30)}...`,
    );

    return token;
  } catch (error) {
    console.error("[Auth Token Generation Error]", error.message);
    throw new Error(`토큰 생성 실패: ${error.message}`);
  }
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
    await privateApi.get("/v1/accounts", accessKey, secretKey);
    return true;
  } catch (error) {
    return false;
  }
};

export default apiClient;
