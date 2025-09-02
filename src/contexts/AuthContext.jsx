import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 현재 사용자 정보 확인
  const checkAuthStatus = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      // 네트워크 오류인 경우 콘솔에만 경고 표시
      if (error.isNetworkError || error.code === 'ERR_NETWORK') {
        console.warn('백엔드 서버에 연결할 수 없습니다. 서버가 실행되고 있는지 확인하세요.');
      }
      // 400/401 오류는 정상적인 비인증 상태로 처리
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  // 로그인
  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        return { success: true, message: response.message };
      } else {
        return { success: false, message: response.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || '로그인 중 오류가 발생했습니다.';
      return { success: false, message };
    }
  };

  // 회원가입
  const signup = async (userData) => {
    try {
      const response = await authAPI.signup(userData);
      if (response.success) {
        return { success: true, message: response.message, user: response.user };
      } else {
        return { 
          success: false, 
          message: response.message,
          errors: response.errors 
        };
      }
    } catch (error) {
      const errorData = error.response?.data;
      return {
        success: false,
        message: errorData?.message || '회원가입 중 오류가 발생했습니다.',
        errors: errorData?.errors || {}
      };
    }
  };

  // 로그아웃
  const logout = async () => {
    try {
      await authAPI.logout();
      setUser(null);
      setIsAuthenticated(false);
      return { success: true, message: '로그아웃되었습니다.' };
    } catch (error) {
      // 로그아웃은 실패해도 클라이언트 상태는 초기화
      setUser(null);
      setIsAuthenticated(false);
      return { success: true, message: '로그아웃되었습니다.' };
    }
  };

  // 컴포넌트 마운트 시 인증 상태 확인
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    signup,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
