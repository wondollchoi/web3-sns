"use client";

/**
 * 🏠 메인 홈페이지 - Step 4 통합 완료!
 * 
 * PostCard 컴포넌트로 완전한 거래 플로우 제공:
 * - 승인 (USDC/PST/NFT)
 * - 판매 설정 (소유자)
 * - 구매 (PST/혼합 결제)
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import PostCard from "@/components/PostCard";

// 🔧 SSR 문제 해결: ConnectKit 버튼을 동적으로 로드
const ConnectKitButton = dynamic(
  () => import("connectkit").then((mod) => mod.ConnectKitButton),
  { ssr: false }
);

export default function Home() {
  const [tokenId, setTokenId] = useState("1");

  return (
    <main className="p-6 space-y-6">
      {/* 🎯 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">🚀 Web3 SNS</h1>
          <p className="text-gray-600">Step 4 통합 완료 - 완전한 거래 플로우</p>
        </div>
        <ConnectKitButton />
      </div>

      {/* 🎮 기능 메뉴 */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">🎨 기능 테스트</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Link 
            href="/mint" 
            className="bg-purple-600 text-white p-4 rounded-lg text-center hover:bg-purple-700 transition-colors"
          >
            🎨 실제 파일 민팅
            <p className="text-sm opacity-80 mt-1">IPFS 업로드 → NFT 생성</p>
          </Link>
          
          <Link 
            href="/post/1" 
            className="bg-green-600 text-white p-4 rounded-lg text-center hover:bg-green-700 transition-colors"
          >
            🛒 토큰 거래
            <p className="text-sm opacity-80 mt-1">승인 → 구매 플로우</p>
          </Link>
          
          <div className="bg-blue-100 text-blue-700 p-4 rounded-lg text-center">
            🔧 개발자 도구
            <p className="text-sm opacity-80 mt-1">아래에서 토큰 ID 테스트</p>
          </div>
        </div>

        <div className="flex items-end gap-3 pt-4 border-t">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              🎯 테스트할 토큰 ID
            </label>
            <input 
              className="border border-gray-300 rounded-md px-3 py-2 w-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              value={tokenId} 
              onChange={(e)=>setTokenId(e.target.value)}
              placeholder="1"
            />
          </div>
          <div className="text-sm text-gray-600">
            <p>💡 해당 토큰의 상세 정보와 거래 기능을 확인할 수 있습니다</p>
            <p>🔧 승인 → 판매 설정 → 구매 플로우를 모두 테스트해보세요</p>
          </div>
        </div>
      </div>

      {/* 🎪 메인 카드 */}
      <PostCard tokenId={Number(tokenId)} />

      {/* 📋 완성된 기능들 */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4 text-green-800">🎉 완성된 기능들</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-green-700">
          <div>
            <h3 className="font-semibold">🔓 승인 시스템</h3>
            <ul className="text-sm space-y-1 mt-1">
              <li>• USDC/PST 토큰 승인</li>
              <li>• NFT 전송 권한 승인</li>
              <li>• 현재 승인 상태 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">🎨 크리에이터 도구</h3>
            <ul className="text-sm space-y-1 mt-1">
              <li>• 판매 시작/중단</li>
              <li>• 가격 설정/변경</li>
              <li>• 실시간 상태 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">🛒 구매 시스템</h3>
            <ul className="text-sm space-y-1 mt-1">
              <li>• PST 결제 (5% 할인)</li>
              <li>• 혼합 결제 (PST + USDC)</li>
              <li>• 실시간 가격 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">🎯 UX/UI</h3>
            <ul className="text-sm space-y-1 mt-1">
              <li>• 단계별 안내 모달</li>
              <li>• 소유자/구매자 구분</li>
              <li>• 상태별 버튼 활성화</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 🚀 다음 단계 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4 text-blue-800">🚀 다음 개발 단계</h2>
        <ul className="space-y-2 text-blue-700">
          <li>✅ Step 4: 프론트엔드 통합 완료</li>
          <li>🔄 Step 5: 게시물 생성 (IPFS 업로드 + 민팅)</li>
          <li>🔄 Step 6: 모더레이션 시스템</li>
          <li>🔄 Step 7: 피드 알고리즘 적용</li>
        </ul>
      </div>
    </main>
  );
}