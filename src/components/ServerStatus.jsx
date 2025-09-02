import React, { useState, useEffect } from 'react';
import { publicAPI } from '../services/api';

const ServerStatus = () => {
  const [serverStatus, setServerStatus] = useState('checking'); // 'checking', 'online', 'offline'
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const checkServerStatus = async () => {
      try {
        await publicAPI.getPublicInfo();
        setServerStatus('online');
        
        // 서버가 온라인이면 상태 표시를 짧게만 보여줌
        setShowStatus(true);
        setTimeout(() => setShowStatus(false), 3000);
      } catch (error) {
        if (error.code === 'ERR_NETWORK' || error.isNetworkError) {
          setServerStatus('offline');
          setShowStatus(true); // 오프라인일 때는 계속 표시
        } else {
          setServerStatus('online'); // 다른 오류는 서버가 온라인이라고 가정
          setShowStatus(true);
          setTimeout(() => setShowStatus(false), 3000);
        }
      }
    };

    checkServerStatus();
  }, []);

  if (!showStatus) return null;

  return (
    <div className={`fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 ${
      serverStatus === 'online' 
        ? 'bg-green-100 text-green-800 border border-green-200' 
        : serverStatus === 'offline'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
    }`}>
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${
          serverStatus === 'online' 
            ? 'bg-green-500' 
            : serverStatus === 'offline'
            ? 'bg-red-500'
            : 'bg-yellow-500'
        }`}></div>
        <span className="text-sm font-medium">
          {serverStatus === 'online' && '백엔드 서버 연결됨'}
          {serverStatus === 'offline' && '백엔드 서버 연결 안됨'}
          {serverStatus === 'checking' && '서버 상태 확인 중...'}
        </span>
        
        {serverStatus === 'offline' && (
          <button
            onClick={() => setShowStatus(false)}
            className="ml-2 text-red-600 hover:text-red-800"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      
      {serverStatus === 'offline' && (
        <p className="text-xs mt-1 opacity-75">
          http://localhost:8080 에서 백엔드 서버를 실행해주세요.
        </p>
      )}
    </div>
  );
};

export default ServerStatus;
