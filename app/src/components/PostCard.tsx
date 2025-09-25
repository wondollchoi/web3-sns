"use client";
import { useAccount, useReadContract } from "wagmi";
import { useState, useEffect } from "react";
import { POSTS_ADDR, POSTS_ABI } from "@/lib/contracts";
import { getContentStatus } from "@/lib/content-visibility";
import ApproveSection from "./ApproveSection";
import CreatorPanel from "./CreatorPanel";
import BuyerPanel from "./BuyerPanel";
import ReportButton from "./ReportButton";

export default function PostCard({ tokenId }:{ tokenId:number }) {
  const { address } = useAccount();
  const [contentStatus, setContentStatus] = useState<any>(null);
  const [isCheckingVisibility, setIsCheckingVisibility] = useState(true);
  
  // 🔍 콘텐츠 가시성 체크
  useEffect(() => {
    async function checkVisibility() {
      try {
        const status = await getContentStatus(tokenId);
        setContentStatus(status);
      } catch (error) {
        console.error('Error checking content visibility:', error);
      } finally {
        setIsCheckingVisibility(false);
      }
    }
    
    checkVisibility();
  }, [tokenId]);
  
  const { data, isLoading, error } = useReadContract({
    address: POSTS_ADDR, 
    abi: POSTS_ABI, 
    functionName: "getPostInfo", 
    args:[BigInt(tokenId)]
  }) as {
    data?: readonly [ string, string, string, bigint, boolean, bigint, bigint ];
    isLoading: boolean;
    error: Error | null;
  };

  // 🔍 가시성 체크 중이거나 로딩 중
  if (isCheckingVisibility || isLoading) return (
    <div className="border rounded-2xl p-5">
      <div className="animate-pulse space-y-3">
        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    </div>
  );

  // 🙈 숨겨진 콘텐츠 처리
  if (contentStatus && ['hidden', 'banned', 'suspended'].includes(contentStatus.status)) {
    // 🔧 data가 있는 경우에만 isOwner 체크 가능
    let isOwnerOfHiddenContent = false;
    if (data && address) {
      const [, owner] = data;
      isOwnerOfHiddenContent = address.toLowerCase() === owner.toLowerCase();
    }
    
    return (
      <div className="border rounded-2xl p-5 bg-gray-100 border-gray-300">
        <div className="text-center space-y-3">
          <div className="text-gray-500">
            <div className="text-4xl mb-2">🙈</div>
            <h3 className="text-lg font-semibold">콘텐츠를 사용할 수 없습니다</h3>
            <p className="text-sm mt-1">
              {contentStatus.hideReason === 'user_reports' && "다수의 신고로 인해 숨겨진 콘텐츠입니다."}
              {contentStatus.hideReason === 'auto_ai' && "자동 검토 시스템에 의해 차단된 콘텐츠입니다."}
              {contentStatus.hideReason === 'admin_review' && "관리자 검토에 의해 숨겨진 콘텐츠입니다."}
              {contentStatus.hideReason === 'copyright' && "저작권 침해로 인해 차단된 콘텐츠입니다."}
              {!contentStatus.hideReason && "커뮤니티 가이드라인 위반으로 숨겨진 콘텐츠입니다."}
            </p>
            {contentStatus.status === 'suspended' && contentStatus.expiresAt && (
              <p className="text-xs text-orange-600 mt-1">
                임시 차단 해제: {new Date(contentStatus.expiresAt).toLocaleString()}
              </p>
            )}
          </div>
          
          {/* 🎯 이의제기 버튼 (소유자인 경우) */}
          {isOwnerOfHiddenContent && contentStatus.status !== 'banned' && (
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
              onClick={() => alert('이의제기 기능은 개발 중입니다.')}
            >
              📝 이의제기
            </button>
          )}
        </div>
      </div>
    );
  }

  if (error) return (
    <div className="border rounded-2xl p-5 bg-red-50 border-red-200">
      <h3 className="text-xl font-semibold text-red-700">❌ 오류 발생</h3>
      <p className="text-red-600 text-sm mt-2">{error.message}</p>
    </div>
  );

  if (!data) return (
    <div className="border rounded-2xl p-5 bg-yellow-50 border-yellow-200">
      <h3 className="text-xl font-semibold text-yellow-700">⚠️ 게시물 없음</h3>
      <p className="text-yellow-600 text-sm mt-2">Token ID {tokenId}에 해당하는 게시물이 없습니다.</p>
    </div>
  );

  const [creator, owner, contentURI, currentPrice, isActive, volume, totalSupply] = data;
  const isForSale = currentPrice > 0n;
  const isOwner = address?.toLowerCase() === owner.toLowerCase();

  return (
    <div className="border rounded-2xl p-5 space-y-4 bg-white shadow-sm">
      {/* 📋 헤더 */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">📝 Post #{tokenId}</h3>
        <div className="flex gap-2">
          <span className={`text-xs px-2 py-1 rounded font-medium ${
            isActive ? "bg-emerald-100 text-emerald-700":"bg-gray-200 text-gray-600"
          }`}>
            {isActive ? "🟢 활성" : "⭕ 비활성"}
          </span>
          {isForSale && (
            <span className="text-xs px-2 py-1 rounded font-medium bg-blue-100 text-blue-700">
              🛒 판매중
            </span>
          )}
          {isOwner && (
            <span className="text-xs px-2 py-1 rounded font-medium bg-purple-100 text-purple-700">
              👑 내 소유
            </span>
          )}
        </div>
      </div>

      {/* 📊 기본 정보 */}
      <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <p><strong>창작자:</strong> <code className="text-xs">{creator}</code></p>
          <p><strong>현재 소유자:</strong> <code className="text-xs">{owner}</code></p>
        </div>
        
        <p><strong>콘텐츠:</strong> 
          <a 
            href={contentURI.replace("ipfs://","https://ipfs.io/ipfs/")} 
            className="text-blue-600 underline ml-1 text-xs break-all" 
            target="_blank"
            rel="noopener noreferrer"
          >
            {contentURI}
          </a>
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t">
          <div>
            <p className="text-gray-600">현재 가격</p>
            <p className="font-semibold">
              {isForSale ? `${Number(currentPrice)/1e6} USDC` : "비매품"}
            </p>
          </div>
          <div>
            <p className="text-gray-600">총 거래량</p>
            <p className="font-semibold">{Number(volume)/1e6} USDC</p>
          </div>
          <div>
            <p className="text-gray-600">발행량</p>
            <p className="font-semibold">{Number(totalSupply)}</p>
          </div>
        </div>
      </div>

      {/* 🔓 승인 섹션 (모든 사용자) */}
      <ApproveSection tokenId={tokenId} />

      {/* 🎨 크리에이터 패널 (소유자만) */}
      {isOwner && <CreatorPanel tokenId={tokenId} />}

      {/* 🛒 구매자 패널 (소유자가 아닌 경우) */}
      {!isOwner && <BuyerPanel tokenId={tokenId} />}

      {/* 💡 설명 */}
      <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded border-l-4 border-blue-200">
        <div className="flex justify-between items-start">
          <div>
            <p><strong>💡 사용 가이드:</strong></p>
            <p>• <strong>소유자:</strong> 판매 설정으로 가격을 정하고 판매를 시작/중단할 수 있습니다</p>
            <p>• <strong>구매자:</strong> PST 결제(5% 할인) 또는 혼합 결제로 구매할 수 있습니다</p>
            <p>• <strong>모든 사용자:</strong> 거래 전 토큰 승인이 필요합니다</p>
          </div>
          
          {/* 🚨 신고 버튼 (소유자가 아닌 경우만) */}
          {!isOwner && (
            <div className="ml-4 pt-1">
              <ReportButton tokenId={tokenId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
