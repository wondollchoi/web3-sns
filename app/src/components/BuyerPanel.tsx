"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { POSTS_ADDR, POSTS_ABI } from "@/lib/contracts";
import Modal from "./Modal";

export default function BuyerPanel({ tokenId }:{ tokenId:number }) {
  const { isConnected } = useAccount();

  // 📊 게시물 정보 읽기
  const { data: postInfo } = useReadContract({
    address: POSTS_ADDR, abi: POSTS_ABI, functionName: "getPostInfo", args:[BigInt(tokenId)]
  }) as { data?: readonly [string, string, string, bigint, boolean, bigint, bigint] };

  // 💰 가격 정보 읽기
  const { data: prices } = useReadContract({
    address: POSTS_ADDR, abi: POSTS_ABI, functionName: "getPostPrices", args:[BigInt(tokenId)]
  }) as { data?: readonly [bigint,bigint,bigint] };

  const usdcPrice = prices?.[0] ?? 0n; // 6 decimals
  const pstPrice  = prices?.[1] ?? 0n; // 18 decimals
  const pstRate   = prices?.[2] ?? 0n;

  // 판매 중인지 확인 (currentPrice > 0 && isForSale)
  const isForSale = postInfo && postInfo[3] > 0n; // currentPrice > 0
  const isActive = postInfo ? postInfo[4] : false;

  // 🎯 모달 상태
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"pst"|"mixed">("pst");
  const [pstAmount, setPstAmount] = useState("0");
  const [usdcAmount, setUsdcAmount] = useState("0");

  const { writeContract, data: tx, isPending } = useWriteContract();
  const { isLoading: waiting, isSuccess: ok } = useWaitForTransactionReceipt({ hash: tx });

  useEffect(()=>{ if (ok) setOpen(false); }, [ok]);

  // 🎯 PST로 구매 (5% 할인 적용)
  const buyPST = () => {
    if (!isConnected) return alert("지갑 연결해주세요");
    if (!isForSale) return alert("판매 중이 아닙니다");
    
    setMode("pst"); 
    setOpen(true);
    writeContract({ 
      address: POSTS_ADDR, 
      abi: POSTS_ABI, 
      functionName: "buyPostWithPST", 
      args:[BigInt(tokenId)] 
    });
  };

  // 💎 혼합 결제로 구매
  const buyMixed = () => {
    if (!isConnected) return alert("지갑 연결해주세요");
    if (!isForSale) return alert("판매 중이 아닙니다");
    
    setMode("mixed"); 
    setOpen(true);
    const pst = BigInt(Math.floor(Number(pstAmount) * 1e18));   // PST 18 decimals
    const usd = BigInt(Math.floor(Number(usdcAmount) * 1e6));   // USDC 6 decimals
    writeContract({ 
      address: POSTS_ADDR, 
      abi: POSTS_ABI, 
      functionName: "buyPostWithMixed", 
      args:[BigInt(tokenId), pst, usd] 
    });
  };

  if (!postInfo) return <div className="border rounded-xl p-4">게시물 정보 로딩 중...</div>;

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <h4 className="font-semibold">💰 구매하기</h4>
      
      {/* 📊 현재 상태 표시 */}
      <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
        <p><strong>상태:</strong> {isActive ? (isForSale ? "판매 중 🟢" : "비매품 🔒") : "비활성 ⭕"}</p>
        <p><strong>소유자:</strong> <code>{postInfo[1]}</code></p>
        {isForSale && (
          <>
            <p><strong>USDC 가격:</strong> {Number(usdcPrice) / 1e6} USDC</p>
            <p><strong>PST 가격 (5% 할인):</strong> {Number(pstPrice) / 1e18} PST</p>
            <p><strong>환율:</strong> 1 USDC = {Number(pstRate)} PST</p>
          </>
        )}
      </div>

      {/* 🚨 구매 불가능한 경우 */}
      {!isActive && (
        <div className="bg-red-50 border border-red-200 p-3 rounded text-red-700">
          ⚠️ 비활성화된 게시물입니다.
        </div>
      )}

      {isActive && !isForSale && (
        <div className="bg-yellow-50 border border-yellow-200 p-3 rounded text-yellow-700">
          💡 소유자가 판매를 시작하지 않았습니다.
        </div>
      )}

      {/* 🛒 구매 버튼들 */}
      {isActive && isForSale && (
        <>
          <div className="space-y-2">
            <h5 className="font-medium">구매 옵션</h5>
            
            <button 
              onClick={buyPST} 
              className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
              disabled={isPending || waiting}
            >
              🟣 PST로 구매 (5% 할인) - {Number(pstPrice) / 1e18} PST
            </button>

            <div className="border rounded-lg p-3 space-y-2">
              <h6 className="text-sm font-medium">💎 혼합 결제</h6>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-600">PST</label>
                  <input 
                    className="w-full border p-2 rounded" 
                    value={pstAmount} 
                    onChange={(e)=>setPstAmount(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-gray-600">USDC</label>
                  <input 
                    className="w-full border p-2 rounded" 
                    value={usdcAmount} 
                    onChange={(e)=>setUsdcAmount(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <button 
                onClick={buyMixed} 
                className="w-full px-3 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
                disabled={isPending || waiting}
              >
                혼합 결제로 구매
              </button>
            </div>
          </div>

          {/* 💡 도움말 */}
          <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
            <p><strong>💡 구매 전 확인:</strong></p>
            <p>• PST/USDC 승인이 완료되었는지 확인하세요</p>
            <p>• PST 결제 시 5% 할인이 자동 적용됩니다</p>
            <p>• 혼합 결제는 PST + USDC 조합으로 결제할 수 있습니다</p>
          </div>
        </>
      )}

      {/* 🎯 거래 진행 모달 */}
      <Modal open={open} onClose={()=>setOpen(false)} title="거래 진행중">
        <div className="space-y-3 text-sm">
          <p><strong>결제 방식:</strong> {mode === "pst" ? "PST 전액 결제" : "PST + USDC 혼합 결제"}</p>
          {isPending && <p className="text-blue-600">📤 트랜잭션 전송 중...</p>}
          {waiting && <p className="text-yellow-600">⏳ 블록 확정 대기 중...</p>}
          {ok && <p className="text-green-600">🎉 구매 완료! ✅</p>}
        </div>
      </Modal>
    </div>
  );
}
