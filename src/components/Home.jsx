import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { publicAPI } from '../services/api';

const Home = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [homeData, setHomeData] = useState(null);
  const [publicInfo, setPublicInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  // 홈 데이터 및 공개 정보 조회
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // 홈 데이터와 공개 정보를 병렬로 조회
        const [homeResponse, publicResponse] = await Promise.all([
          publicAPI.getHomeData(),
          publicAPI.getPublicInfo()
        ]);
        
        setHomeData(homeResponse);
        setPublicInfo(publicResponse);
      } catch (error) {
        console.error('데이터 조회 오류:', error);
        
        // 네트워크 오류가 아닌 경우에만 기본 데이터 설정
        if (!error.isNetworkError && error.code !== 'ERR_NETWORK') {
          // 기본 메시지 설정
          setHomeData({
            message: '서버 연결 오류로 인해 데이터를 불러올 수 없습니다.',
            authenticated: isAuthenticated
          });
          setPublicInfo({
            message: '공개 API 연결 오류',
            timestamp: Date.now()
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      // 로그아웃 후 데이터 새로고침
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">JWT Security Demo</h1>
            </div>
            
            {isAuthenticated && user && (
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-700">
                  안녕하세요, <span className="font-medium">{user.name}</span>님!
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  로그아웃
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* 홈 데이터 섹션 */}
          {homeData && (
            <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  홈 페이지 정보
                </h2>
                <div className="mt-2 text-sm text-gray-600">
                  <p className="mb-2">{homeData.message}</p>
                  <div className="flex items-center">
                    <span className="mr-2">인증 상태:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      homeData.authenticated 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {homeData.authenticated ? '인증됨' : '비인증'}
                    </span>
                  </div>
                  
                  {homeData.user && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-md">
                      <h3 className="font-medium text-gray-900 mb-2">사용자 정보</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>ID: {homeData.user.id}</div>
                        <div>역할: {homeData.user.role}</div>
                        <div>사용자명: {homeData.user.username}</div>
                        <div>이름: {homeData.user.name}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 공개 정보 섹션 */}
          {publicInfo && (
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  공개 API 정보
                </h2>
                <div className="mt-2 text-sm text-gray-600">
                  <p className="mb-2">{publicInfo.message}</p>
                  <p className="text-xs text-gray-500">
                    타임스탬프: {new Date(publicInfo.timestamp).toLocaleString('ko-KR')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 인증되지 않은 사용자를 위한 안내 */}
          {!isAuthenticated && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    로그인하면 더 많은 정보를 확인할 수 있습니다
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <p>JWT 토큰을 통한 인증으로 추가적인 사용자 정보와 기능에 접근할 수 있습니다.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Home;
