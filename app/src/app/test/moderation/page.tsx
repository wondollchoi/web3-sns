"use client";

/**
 * 🧪 모더레이션 테스트 페이지
 * 
 * 신고 → 핀아웃 플로우를 테스트할 수 있는 페이지
 */

import { useState } from "react";
import { useAccount } from "wagmi";
import Link from "next/link";

export default function ModerationTestPage() {
  const { address, isConnected } = useAccount();
  
  const [testTokenId, setTestTokenId] = useState("1");
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const [reportResults, setReportResults] = useState<any[]>([]);
  
  const [hideTokenId, setHideTokenId] = useState("1");
  const [hideReason, setHideReason] = useState("admin_review");
  const [isHiding, setIsHiding] = useState(false);

  // 신고 시뮬레이션
  const handleTestReport = async () => {
    if (!isConnected || !address) {
      alert("지갑을 연결해주세요.");
      return;
    }
    
    setIsReporting(true);
    
    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tokenId: parseInt(testTokenId),
          reporterAddress: address,
          reason: reportReason,
          details: reportDetails || `테스트 신고 - ${new Date().toLocaleString()}`
        })
      });
      
      const result = await response.json();
      
      const newResult = {
        time: new Date().toLocaleString(),
        tokenId: testTokenId,
        action: '신고',
        status: result.success ? '성공' : '실패',
        message: result.message || result.error
      };
      
      setReportResults(prev => [newResult, ...prev]);
      
      if (result.success) {
        alert(`토큰 #${testTokenId} 신고가 접수되었습니다!`);
      } else {
        alert(`신고 실패: ${result.error}`);
      }
      
    } catch (error) {
      console.error('Report test error:', error);
      alert('신고 테스트 중 오류가 발생했습니다.');
    } finally {
      setIsReporting(false);
    }
  };

  // 관리자 숨김 시뮬레이션 (데모용)
  const handleTestHide = async () => {
    if (!isConnected || !address) {
      alert("지갑을 연결해주세요.");
      return;
    }
    
    setIsHiding(true);
    
    try {
      // 실제로는 관리자 권한 체크가 필요하지만, 테스트용이므로 시뮬레이션
      const response = await fetch('/api/admin/hide', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': 'demo-admin-key', // 테스트용 키
          'x-admin-address': address
        },
        body: JSON.stringify({
          tokenId: parseInt(hideTokenId),
          reason: hideReason
        })
      });
      
      const result = await response.json();
      
      const newResult = {
        time: new Date().toLocaleString(),
        tokenId: hideTokenId,
        action: '관리자 숨김',
        status: result.success ? '성공' : '실패',
        message: result.message || result.error
      };
      
      setReportResults(prev => [newResult, ...prev]);
      
      if (result.success) {
        alert(`토큰 #${hideTokenId}이(가) 관리자에 의해 숨겨졌습니다!`);
      } else {
        alert(`숨김 실패: ${result.error}`);
      }
      
    } catch (error) {
      console.error('Hide test error:', error);
      alert('숨김 테스트 중 오류가 발생했습니다.');
    } finally {
      setIsHiding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🧪 모더레이션 테스트</h1>
          <p className="text-gray-600">신고 → 핀아웃 플로우를 테스트해보세요</p>
          
          <div className="mt-4">
            <Link
              href="/"
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              ← 메인으로
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* 신고 테스트 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-orange-600">🚨 신고 시스템 테스트</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  신고할 토큰 ID
                </label>
                <input
                  type="number"
                  value={testTokenId}
                  onChange={(e) => setTestTokenId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500"
                  placeholder="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  신고 사유
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500"
                >
                  <option value="spam">스팸 또는 사기</option>
                  <option value="inappropriate">부적절한 콘텐츠</option>
                  <option value="copyright">저작권 침해</option>
                  <option value="harassment">괴롭힘</option>
                  <option value="misinformation">가짜 정보</option>
                  <option value="other">기타</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  상세 내용 (선택)
                </label>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500"
                  rows={3}
                  placeholder="신고 사유를 자세히 적어주세요..."
                />
              </div>
              
              <button
                onClick={handleTestReport}
                disabled={!isConnected || isReporting}
                className="w-full py-2 px-4 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50"
              >
                {isReporting ? "신고 처리 중..." : "🚨 신고하기"}
              </button>
              
              {!isConnected && (
                <p className="text-red-500 text-sm text-center">지갑 연결이 필요합니다</p>
              )}
            </div>
          </div>

          {/* 관리자 숨김 테스트 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-red-600">👑 관리자 숨김 테스트</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  숨길 토큰 ID
                </label>
                <input
                  type="number"
                  value={hideTokenId}
                  onChange={(e) => setHideTokenId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500"
                  placeholder="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  숨김 사유
                </label>
                <select
                  value={hideReason}
                  onChange={(e) => setHideReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500"
                >
                  <option value="admin_review">관리자 검토</option>
                  <option value="user_reports">다수 신고</option>
                  <option value="auto_ai">AI 자동 감지</option>
                  <option value="copyright">저작권 침해</option>
                  <option value="legal_request">법적 요청</option>
                </select>
              </div>
              
              <button
                onClick={handleTestHide}
                disabled={!isConnected || isHiding}
                className="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isHiding ? "숨김 처리 중..." : "🙈 콘텐츠 숨기기"}
              </button>
              
              <div className="text-xs text-gray-500 bg-yellow-50 p-3 rounded">
                ⚠️ 실제 환경에서는 관리자 권한이 필요합니다. 
                이 테스트는 데모용입니다.
              </div>
            </div>
          </div>
        </div>

        {/* 테스트 결과 */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">📊 테스트 결과</h2>
          
          {reportResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🧪</div>
              <p>아직 테스트 결과가 없습니다.</p>
              <p className="text-sm mt-1">위에서 신고나 숨김 기능을 테스트해보세요.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">시간</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">토큰 ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">액션</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">메시지</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportResults.map((result, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.time}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{result.tokenId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.action}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          result.status === '성공' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {result.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {result.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 설명 */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">🔍 모더레이션 플로우 설명</h3>
          <div className="text-blue-700 space-y-2 text-sm">
            <p><strong>1단계:</strong> 사용자가 부적절한 콘텐츠를 신고합니다.</p>
            <p><strong>2단계:</strong> 신고가 누적되면 (현재 25회) 자동으로 콘텐츠가 숨겨집니다.</p>
            <p><strong>3단계:</strong> 관리자가 검토하여 복구하거나 영구 차단합니다.</p>
            <p><strong>4단계:</strong> 사용자는 이의제기를 통해 복구를 요청할 수 있습니다.</p>
          </div>
        </div>

        {/* 관련 링크 */}
        <div className="mt-8 text-center space-x-4">
          <Link
            href="/admin"
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            👑 관리자 대시보드
          </Link>
          <Link
            href="/"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            메인 페이지
          </Link>
        </div>
      </div>
    </div>
  );
}
