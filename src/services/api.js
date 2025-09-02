import axios from 'axios';

// API 기본 설정
const API_BASE_URL = 'http://localhost:8080/api';

// axios 인스턴스 생성
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // HttpOnly 쿠키 전송을 위해 필요
  headers: {
    'Content-Type': 'application/json',
  },
});

// API 응답 인터셉터 - 오류 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 네트워크 오류 (서버가 실행되지 않음)
    if (error.code === 'ERR_NETWORK') {
      console.warn('서버에 연결할 수 없습니다. 백엔드 서버가 실행되고 있는지 확인하세요.');
      error.isNetworkError = true;
    }
    // 인증 오류
    else if (error.response?.status === 401) {
      console.log('인증 오류:', error.response.data?.message || '인증에 실패했습니다.');
    }
    // 400 오류 (잘못된 요청)
    else if (error.response?.status === 400) {
      console.log('요청 오류:', error.response.data?.message || '잘못된 요청입니다.');
    }
    
    return Promise.reject(error);
  }
);

// 인증 관련 API
export const authAPI = {
  // 회원가입
  signup: async (userData) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
  },

  // 로그인
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // 로그아웃
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // 현재 사용자 정보 조회
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// 일반 API
export const publicAPI = {
  // 홈 데이터 조회
  getHomeData: async () => {
    const response = await api.get('/home');
    return response.data;
  },

  // 공개 정보 조회
  getPublicInfo: async () => {
    const response = await api.get('/public/info');
    return response.data;
  },
};

export default api;
