"use client";

/**
 * 👑 관리자 대시보드
 * 
 * 관리자만 접근 가능한 페이지
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useRouter } from "next/navigation";
import { getUserProfile } from "@/lib/user-system";
import { getReviewQueue, getVisibilityStats } from "@/lib/content-visibility";
import { getModerationDashboard } from "@/lib/moderation-simple";

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'moderation' | 'users' | 'content'>('overview');
  
  // 통계 데이터
  const [moderationStats, setModerationStats] = useState<any>(null);
  const [visibilityStats, setVisibilityStats] = useState<any>(null);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);

  // 관리자 권한 확인
  useEffect(() => {
    async function checkAdminAccess() {
      if (!isConnected || !address) {
        router.push('/');
        return;
      }
      
      try {
        const profile = await getUserProfile(address);
        const isUserAdmin = profile?.isAdmin || false;
        
        if (!isUserAdmin) {
          alert("관리자 권한이 필요합니다.");
          router.push('/');
          return;
        }
        
        setIsAdmin(true);
        
        // 데이터 로드
        try {
          const modStats = getModerationDashboard();
          const visStats = getVisibilityStats();
          const queue = await getReviewQueue(20);
          
          setModerationStats(modStats);
          setVisibilityStats(visStats);
          setReviewQueue(queue);
          
        } catch (error) {
          console.error('Error loading admin data:', error);
        } finally {
          setIsLoading(false);
        }
        
      } catch (error) {
        console.error('Error checking admin access:', error);
        router.push('/');
      }
    }
    
    checkAdminAccess();
  }, [address, isConnected, router]);

  // 콘텐츠 숨김/복구 처리
  const handleContentAction = async (tokenId: number, action: 'hide' | 'restore', reason?: string) => {
    try {
      const response = await fetch('/api/admin/hide', {
        method: action === 'hide' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_SECRET || 'demo-admin-key',
          'x-admin-address': address || ''
        },
        body: JSON.stringify({
          tokenId,
          reason: reason || (action === 'hide' ? 'admin_review' : 'admin_restored')
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert(`토큰 ${tokenId}이(가) ${action === 'hide' ? '숨겨졌습니다' : '복구되었습니다'}.`);
        // 큐 새로고침
        const newQueue = await getReviewQueue(20);
        setReviewQueue(newQueue);
      } else {
        alert(`처리 실패: ${result.error}`);
      }
      
    } catch (error) {
      console.error('Error handling content action:', error);
      alert('처리 중 오류가 발생했습니다.');
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">지갑 연결이 필요합니다</h1>
          <p className="text-gray-600">관리자 페이지에 접근하려면 지갑을 연결해주세요.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">접근 권한이 없습니다</h1>
          <p className="text-gray-600">관리자만 접근할 수 있는 페이지입니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">👑 관리자 대시보드</h1>
              <span className="px-3 py-1 bg-red-100 text-red-600 text-sm rounded-full">
                Admin Panel
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{address}</span>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
              >
                메인으로
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            {[
              { key: 'overview', label: '📊 개요', },
              { key: 'moderation', label: '🛡️ 모더레이션' },
              { key: 'users', label: '👥 사용자' },
              { key: 'content', label: '📝 콘텐츠' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? "border-red-500 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* 개요 탭 */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* 주요 지표 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">👥</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">총 사용자</dt>
                      <dd className="text-lg font-medium text-gray-900">1,247</dd>
                    </dl>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">📝</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">총 게시물</dt>
                      <dd className="text-lg font-medium text-gray-900">{visibilityStats?.totalContent || "0"}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">🚨</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">검토 대기</dt>
                      <dd className="text-lg font-medium text-gray-900">{visibilityStats?.pendingAppeals || "0"}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">🙈</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">숨겨진 콘텐츠</dt>
                      <dd className="text-lg font-medium text-gray-900">{visibilityStats?.hiddenContent || "0"}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* 모더레이션 요약 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">🛡️ 모더레이션 현황</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">오늘 업로드</p>
                  <p className="text-2xl font-bold text-blue-600">{moderationStats?.todayUploads || "0"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">자동 차단</p>
                  <p className="text-2xl font-bold text-red-600">{moderationStats?.autoBlocked || "0"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">사용자 신고</p>
                  <p className="text-2xl font-bold text-yellow-600">{moderationStats?.userReports || "0"}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 모더레이션 탭 */}
        {activeTab === 'moderation' && (
          <div className="space-y-6">
            
            {/* 검토 대기열 */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">🔍 검토 대기열</h3>
                <p className="text-sm text-gray-600">관리자 검토가 필요한 콘텐츠 목록</p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        토큰 ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        상태
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        숨김 이유
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        신고 수
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        날짜
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        액션
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reviewQueue.map((item) => (
                      <tr key={item.tokenId}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{item.tokenId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            item.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                            item.status === 'hidden' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {item.status === 'under_review' ? '검토중' :
                             item.status === 'hidden' ? '숨김' : item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.hideReason === 'user_reports' ? '사용자 신고' :
                           item.hideReason === 'auto_ai' ? 'AI 자동 감지' :
                           item.hideReason || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.reportCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(item.hiddenAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          {item.status === 'hidden' ? (
                            <button
                              onClick={() => handleContentAction(item.tokenId, 'restore')}
                              className="text-green-600 hover:text-green-900"
                            >
                              복구
                            </button>
                          ) : (
                            <button
                              onClick={() => handleContentAction(item.tokenId, 'hide')}
                              className="text-red-600 hover:text-red-900"
                            >
                              숨김
                            </button>
                          )}
                          <button className="text-blue-600 hover:text-blue-900">
                            상세
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {reviewQueue.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-4xl mb-4">✅</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">검토할 콘텐츠가 없습니다</h3>
                    <p className="text-gray-600">모든 콘텐츠가 정상 상태입니다.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 사용자 탭 */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">👥 사용자 관리</h3>
            <p className="text-gray-600">사용자 관리 기능은 개발 중입니다.</p>
          </div>
        )}

        {/* 콘텐츠 탭 */}
        {activeTab === 'content' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">📝 콘텐츠 관리</h3>
            <p className="text-gray-600">콘텐츠 관리 기능은 개발 중입니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
