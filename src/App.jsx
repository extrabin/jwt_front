import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import ErrorBoundary from './components/ErrorBoundary';
import ServerStatus from './components/ServerStatus';

// 메인 앱 컴포넌트 (인증 상태에 따른 라우팅)
const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [currentView, setCurrentView] = useState('login'); // 'login' | 'signup'

  // 로딩 중일 때 스피너 표시
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">인증 상태 확인 중...</p>
        </div>
      </div>
    );
  }

  // 인증된 사용자는 홈 페이지 표시
  if (isAuthenticated) {
    return <Home />;
  }

  // 인증되지 않은 사용자는 로그인/회원가입 페이지 표시
  if (currentView === 'login') {
    return (
      <Login 
        onSwitchToSignup={() => setCurrentView('signup')}
      />
    );
  }

  return (
    <Signup 
      onSwitchToLogin={() => setCurrentView('login')}
    />
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ServerStatus />
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App
