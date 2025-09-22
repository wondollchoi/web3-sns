"use client";
import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { POSTS_ADDR, POSTS_ABI } from "@/lib/contracts";

export default function CreatorPanel({ tokenId }:{ tokenId:number }) {
  const { isConnected } = useAccount();
  const [priceUSDC, setPriceUSDC] = useState("10"); // 10 USDC 기본
  const { writeContract, data: tx, isPending } = useWriteContract();
  const { isLoading: waiting, isSuccess: ok } = useWaitForTransactionReceipt({ hash: tx });

  const enableSale = () => {
    if (!isConnected) return alert("지갑을 연결해주세요");
    const price = BigInt(Math.floor(Number(priceUSDC) * 1e6)); // 6 decimals
    writeContract({ address: POSTS_ADDR, abi: POSTS_ABI, functionName: "enableSale", args:[BigInt(tokenId), price] });
  };

  const disableSale = () => {
    if (!isConnected) return alert("지갑을 연결해주세요");
    writeContract({ address: POSTS_ADDR, abi: POSTS_ABI, functionName: "disableSale", args:[BigInt(tokenId)] });
  };

  const updatePrice = () => {
    if (!isConnected) return alert("지갑을 연결해주세요");
    const price = BigInt(Math.floor(Number(priceUSDC) * 1e6));
    writeContract({ address: POSTS_ADDR, abi: POSTS_ABI, functionName: "updateSalePrice", args:[BigInt(tokenId), price] });
  };

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <h4 className="font-semibold">🎨 크리에이터 판매 설정</h4>
      
      <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded">
        <p><strong>💡 우리 프로젝트 모델:</strong></p>
        <p>• 게시물 생성 시 바로 소유자가 됩니다 (에스크로 없음)</p>
        <p>• 판매하고 싶을 때 가격을 설정하고 판매를 활성화하세요</p>
        <p>• 언제든지 판매 중단하거나 가격을 변경할 수 있습니다</p>
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">판매가 (USDC)</label>
          <input 
            className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
            value={priceUSDC} 
            onChange={(e)=>setPriceUSDC(e.target.value)}
            placeholder="10"
          />
        </div>
        <button 
          onClick={enableSale} 
          className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed" 
          disabled={isPending || waiting}
        >
          🟢 판매 시작
        </button>
      </div>

      <div className="flex gap-2">
        <button 
          onClick={updatePrice} 
          className="flex-1 px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" 
          disabled={isPending || waiting}
        >
          💰 가격 변경
        </button>
        <button 
          onClick={disableSale} 
          className="flex-1 px-4 py-2 rounded-md bg-gray-600 text-white hover:bg-gray-700 disabled:opacity-50" 
          disabled={isPending || waiting}
        >
          🔒 판매 중단
        </button>
      </div>

      {/* 📊 상태 표시 */}
      <div className="space-y-1 text-sm">
        {isPending && <p className="text-blue-600">📤 트랜잭션 전송 중...</p>}
        {waiting && <p className="text-yellow-600">⏳ 블록 확정 대기 중...</p>}
        {ok && <p className="text-green-600">🎉 설정 완료! ✅</p>}
      </div>
    </div>
  );
}
