import { create } from 'zustand';

/**
 * API 키 상태 관리 스토어
 * LocalStorage/SessionStorage와 연동하여 API 키를 관리합니다.
 */

const useApiKeyStore = create((set, get) => ({
  // 상태
  accessKey: '',
  secretKey: '',
  isStored: false, // LocalStorage에 저장되었는지 여부
  isValid: null, // API 키 유효성 (null: 미검증, true: 유효, false: 무효)

  // 초기화 함수 (앱 시작 시 저장된 키 불러오기)
  initialize: () => {
    const localAccessKey = localStorage.getItem('bithumb_access_key');
    const localSecretKey = localStorage.getItem('bithumb_secret_key');
    const sessionAccessKey = sessionStorage.getItem('bithumb_access_key');
    const sessionSecretKey = sessionStorage.getItem('bithumb_secret_key');

    if (localAccessKey && localSecretKey) {
      set({
        accessKey: localAccessKey,
        secretKey: localSecretKey,
        isStored: true,
      });
    } else if (sessionAccessKey && sessionSecretKey) {
      set({
        accessKey: sessionAccessKey,
        secretKey: sessionSecretKey,
        isStored: false,
      });
    }
  },

  // API 키 저장
  setApiKeys: (accessKey, secretKey, saveToStorage = false) => {
    set({
      accessKey,
      secretKey,
      isStored: saveToStorage,
      isValid: null, // 새 키 설정 시 검증 상태 초기화
    });

    // 기존 저장된 키 모두 삭제
    localStorage.removeItem('bithumb_access_key');
    localStorage.removeItem('bithumb_secret_key');
    sessionStorage.removeItem('bithumb_access_key');
    sessionStorage.removeItem('bithumb_secret_key');

    // 새 키 저장
    if (saveToStorage) {
      localStorage.setItem('bithumb_access_key', accessKey);
      localStorage.setItem('bithumb_secret_key', secretKey);
    } else {
      sessionStorage.setItem('bithumb_access_key', accessKey);
      sessionStorage.setItem('bithumb_secret_key', secretKey);
    }
  },

  // API 키 삭제
  clearApiKeys: () => {
    set({
      accessKey: '',
      secretKey: '',
      isStored: false,
      isValid: null,
    });

    localStorage.removeItem('bithumb_access_key');
    localStorage.removeItem('bithumb_secret_key');
    sessionStorage.removeItem('bithumb_access_key');
    sessionStorage.removeItem('bithumb_secret_key');
  },

  // API 키 유효성 설정
  setValidity: (isValid) => {
    set({ isValid });
  },

  // API 키 존재 여부 확인
  hasKeys: () => {
    const state = get();
    return !!(state.accessKey && state.secretKey);
  },

  // API 키 가져오기
  getKeys: () => {
    const state = get();
    return {
      accessKey: state.accessKey,
      secretKey: state.secretKey,
    };
  },
}));

export default useApiKeyStore;
