"use client";

/**
 * 🔐 인증 페이지 (로그인/회원가입)
 * 
 * 기능:
 * 1. 로그인: 기존 회원 지갑 연결
 * 2. 회원가입: 신규 회원 가입 플로우
 * 3. 개인정보 동의 처리
 * 4. 단계별 가이드
 */

import { useState, useEffect } from "react";
import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { getUserProfile, createUserProfileWithData } from "@/lib/user-system";
import { login, logout } from "@/lib/auth";

// 🔧 SSR 문제 해결: ConnectKit 버튼을 동적으로 로드
const ConnectKitButton = dynamic(
  () => import("connectkit").then((mod) => mod.ConnectKitButton),
  { ssr: false }
);

type AuthStep = 'select' | 'login' | 'signup-agreement' | 'signup-wallet' | 'signup-profile' | 'signup-complete';

export default function AuthPage() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const router = useRouter();
  
  const [currentStep, setCurrentStep] = useState<AuthStep>('select');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [profileData, setProfileData] = useState({
    nickname: '',
    displayName: '',
    bio: ''
  });

  // 지갑 연결 상태 확인
  useEffect(() => {
    if (isConnected && address) {
      if (currentStep === 'login') {
        handleLogin();
      } else if (currentStep === 'signup-wallet') {
        setCurrentStep('signup-profile');
      }
    }
  }, [isConnected, address, currentStep]);

  // 로그인 처리
  const handleLogin = async () => {
    if (!address) return;

    setIsLoading(true);
    setError(null);

    try {
      const profile = await getUserProfile(address);

      if (profile) {
        // 기존 회원 - 로그인 성공 (지갑 서명 포함)
        const signMessage = async (message: string): Promise<string> => {
          const signature = await signMessageAsync({ message });
          return signature;
        };

        await login(address, signMessage);
        router.push('/');
      } else {
        // 신규 회원 - 회원가입으로 안내
        setError('등록되지 않은 지갑입니다. 회원가입을 진행해주세요.');
        setCurrentStep('select');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('로그인 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // 회원가입 처리
  const handleSignup = async () => {
    if (!address) return;

    setIsLoading(true);
    setError(null);

    try {
      const existingProfile = await getUserProfile(address);

      if (existingProfile) {
        // 이미 가입된 회원
        setError('이미 가입된 지갑입니다. 로그인을 진행해주세요.');
        setCurrentStep('select');
        return;
      }

      // 신규 회원가입 (사용자 입력 데이터 포함)
      const newProfile = await createUserProfileWithData(address, profileData);

      if (newProfile) {
        // 회원가입 후 로그인 (지갑 서명 포함)
        const signMessage = async (message: string): Promise<string> => {
          const signature = await signMessageAsync({ message });
          return signature;
        };

        await login(address, signMessage);
        setCurrentStep('signup-complete');

        // 2초 후 메인 페이지로 이동
        setTimeout(() => {
          router.push('/');
        }, 2000);
      } else {
        setError('회원가입 중 오류가 발생했습니다.');
      }

    } catch (error) {
      console.error('Signup error:', error);
      setError('회원가입 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // 개인정보 동의 확인
  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAgreedToTerms(e.target.checked);
  };

  // 단계별 렌더링
  const renderStep = () => {
    switch (currentStep) {
      case 'select':
        return (
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Web3 SNS</h1>
              <p className="text-gray-600">창작자와 투자자를 연결하는 플랫폼</p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => setCurrentStep('login')}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                로그인
              </button>
              
              <button
                onClick={() => setCurrentStep('signup-agreement')}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors"
              >
                회원가입
              </button>
            </div>
          </div>
        );

      case 'login':
        return (
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">로그인</h2>
              <p className="text-gray-600">지갑을 연결하여 로그인하세요</p>
            </div>
            
            <div className="space-y-4">
              <ConnectKitButton />
              
              {isLoading && (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-2">로그인 중...</p>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
              
              <button
                onClick={() => setCurrentStep('select')}
                className="w-full text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← 뒤로가기
              </button>
            </div>
          </div>
        );

      case 'signup-agreement':
        return (
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">회원가입</h2>
              <p className="text-gray-600">개인정보 처리방침에 동의해주세요</p>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg max-h-96 overflow-y-auto">
                <h3 className="font-bold text-lg mb-4">개인정보 처리방침</h3>
                <div className="text-sm text-gray-700 space-y-4">
                  <p>
                    <strong>1. 개인정보 수집 및 이용 목적</strong><br/>
                    - 서비스 제공 및 계약 이행<br/>
                    - 회원 식별 및 본인 확인<br/>
                    - 고객 상담 및 불만 처리
                  </p>
                  <p>
                    <strong>2. 수집하는 개인정보 항목</strong><br/>
                    - 지갑 주소 (필수)<br/>
                    - 닉네임, 프로필 정보 (선택)
                  </p>
                  <p>
                    <strong>3. 개인정보 보유 및 이용 기간</strong><br/>
                    - 회원 탈퇴 시까지 보유<br/>
                    - 법령에 따른 보존 의무가 있는 경우 해당 기간까지 보유
                  </p>
                  <p>
                    <strong>4. 개인정보 제3자 제공</strong><br/>
                    - 원칙적으로 제3자에게 제공하지 않음<br/>
                    - 법령에 의해 요구되는 경우에만 제공
                  </p>
                </div>
              </div>
              
              <label className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={handleAgreementChange}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">
                  개인정보 처리방침에 동의합니다. (필수)
                </span>
              </label>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setCurrentStep('select')}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  뒤로가기
                </button>
                <button
                  onClick={() => setCurrentStep('signup-wallet')}
                  disabled={!agreedToTerms}
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  동의하고 계속하기
                </button>
              </div>
            </div>
          </div>
        );

      case 'signup-wallet':
        return (
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">지갑 연결</h2>
              <p className="text-gray-600">회원가입을 위해 지갑을 연결해주세요</p>
            </div>
            
            <div className="space-y-4">
              <ConnectKitButton />
              
              <button
                onClick={() => setCurrentStep('signup-agreement')}
                className="w-full text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← 뒤로가기
              </button>
            </div>
          </div>
        );

      case 'signup-profile':
        return (
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">프로필 설정</h2>
              <p className="text-gray-600">기본 정보를 입력해주세요</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  닉네임 *
                </label>
                <input
                  type="text"
                  value={profileData.nickname}
                  onChange={(e) => setProfileData({...profileData, nickname: e.target.value})}
                  placeholder="닉네임을 입력하세요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  표시명
                </label>
                <input
                  type="text"
                  value={profileData.displayName}
                  onChange={(e) => setProfileData({...profileData, displayName: e.target.value})}
                  placeholder="표시명을 입력하세요 (선택사항)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  자기소개
                </label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                  placeholder="자기소개를 입력하세요 (선택사항)"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setCurrentStep('signup-wallet')}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  뒤로가기
                </button>
                <button
                  onClick={handleSignup}
                  disabled={!profileData.nickname || isLoading}
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? '가입 중...' : '회원가입 완료'}
                </button>
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
            </div>
          </div>
        );

      case 'signup-complete':
        return (
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">회원가입 완료!</h2>
              <p className="text-gray-600">Web3 SNS에 오신 것을 환영합니다!</p>
            </div>
            
            <div className="animate-pulse">
              <p className="text-gray-500">메인 페이지로 이동 중...</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {renderStep()}
    </div>
  );
}
