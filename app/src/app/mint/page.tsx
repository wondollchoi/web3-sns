/**
 * 📝 민팅 페이지
 * 
 * 사용자가 실제 파일을 업로드하고 NFT를 생성하는 페이지
 */

import MintingFlow from "@/components/MintingFlow";
import BottomNavigation from "@/components/BottomNavigation";

export default function MintPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎨 창작물 NFT 만들기
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            당신의 창작물을 영구적으로 보존하고, 소유권을 증명하며, 
            PST 토큰 보상도 받아보세요!
          </p>
        </div>

        <MintingFlow />

        {/* 💡 가이드 섹션 */}
        <div className="max-w-4xl mx-auto mt-12">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold mb-6 text-center">🔧 민팅 가이드</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-600">💰 보상 시스템</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✅ 게시물 생성 시: <strong>20 PST</strong> 즉시 지급</li>
                  <li>✅ 첫 판매 시: 매출의 <strong>90%</strong> 수익</li>
                  <li>✅ 2차 거래 시: 매출의 <strong>5%</strong> 로열티</li>
                  <li>✅ PST로 구매 시: <strong>5% 할인</strong> 혜택</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-600">🛡️ 안전한 보관</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✅ IPFS 분산 저장소로 <strong>영구 보존</strong></li>
                  <li>✅ 블록체인으로 <strong>소유권 증명</strong></li>
                  <li>✅ 암호화된 해시로 <strong>위변조 방지</strong></li>
                  <li>✅ 전 세계 노드로 <strong>언제나 접근</strong></li>
                </ul>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">📋 주의사항</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• 업로드한 파일은 영구적으로 보존되며 삭제할 수 없습니다</li>
                <li>• 저작권을 확실히 보유한 콘텐츠만 업로드해주세요</li>
                <li>• 불법적이거나 부적절한 콘텐츠는 모더레이션될 수 있습니다</li>
                <li>• 가스비는 네트워크 상황에 따라 변동될 수 있습니다</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 📱 하단 네비게이션 */}
      <BottomNavigation />
    </div>
  );
}
