"use client";
import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ERC1155_ABI, ERC20_ABI, POSTS_ADDR, USDC_ADDR, PST_ADDR } from "@/lib/contracts";

export default function ApproveSection({ }: { tokenId: number }) {
  const { address, isConnected } = useAccount();
  const [usdcToApprove, setUsdcToApprove] = useState("100"); // 기본 100 USDC
  const [pstToApprove, setPstToApprove]   = useState("1000"); // 기본 1000 PST
  const [openAll, setOpenAll] = useState(false);

  // 🔍 현재 승인 상태 확인
  const { data: usdcAllowance } = useReadContract({
    address: USDC_ADDR,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: [address!, POSTS_ADDR],
    query: { enabled: !!address }
  });

  const { data: pstAllowance } = useReadContract({
    address: PST_ADDR,
    abi: ERC20_ABI,
    functionName: "allowance", 
    args: [address!, POSTS_ADDR],
    query: { enabled: !!address && !!PST_ADDR }
  });

  const { data: nftApproved } = useReadContract({
    address: POSTS_ADDR,
    abi: ERC1155_ABI,
    functionName: "isApprovedForAll",
    args: [address!, POSTS_ADDR],
    query: { enabled: !!address }
  });

  // 💰 ERC20 승인 (USDC, PST)
  const { writeContract: write20, data: tx20, isPending: pending20 } = useWriteContract();
  const { isLoading: waiting20, isSuccess: ok20 } = useWaitForTransactionReceipt({ hash: tx20 });

  // 🎭 ERC1155 승인 (NFT 전송 권한)
  const { writeContract: write1155, data: tx1155, isPending: pending1155 } = useWriteContract();
  const { isLoading: waiting1155, isSuccess: ok1155 } = useWaitForTransactionReceipt({ hash: tx1155 });

  const approveUSDC = () => {
    if (!isConnected) return alert("지갑 연결해주세요");
    const amount = BigInt(Math.floor(Number(usdcToApprove) * 1e6)); // 6 decimals
    write20({ address: USDC_ADDR, abi: ERC20_ABI, functionName: "approve", args:[POSTS_ADDR, amount] });
  };

  const approvePST = () => {
    if (!isConnected) return alert("지갑 연결해주세요");
    if (!PST_ADDR) return alert("PST 토큰 주소가 설정되지 않았습니다");
    const amount = BigInt(Math.floor(Number(pstToApprove) * 1e18)); // 18 decimals
    write20({ address: PST_ADDR, abi: ERC20_ABI, functionName: "approve", args:[POSTS_ADDR, amount] });
  };

  const approveNFT = () => {
    if (!isConnected) return alert("지갑 연결해주세요");
    write1155({ address: POSTS_ADDR, abi: ERC1155_ABI, functionName: "setApprovalForAll", args:[POSTS_ADDR, true] });
  };

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">🔓 거래 승인</h4>
        <button onClick={()=>setOpenAll(v=>!v)} className="text-sm underline text-blue-600">
          {openAll ? "접기" : "자세히"}
        </button>
      </div>

      {openAll && (
        <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
          <p><strong>📋 승인이 필요한 이유:</strong></p>
          <p>• <strong>USDC 승인:</strong> 컨트랙트가 당신의 USDC를 사용할 수 있게 허용</p>
          <p>• <strong>PST 승인:</strong> 컨트랙트가 당신의 PST를 사용할 수 있게 허용</p>
          <p>• <strong>NFT 승인:</strong> 판매 시 컨트랙트가 당신의 NFT를 구매자에게 전송할 수 있게 허용</p>
          <p className="mt-2 text-orange-600">⚠️ 승인은 한 번만 하면 되며, 이후 여러 번 거래 가능합니다.</p>
        </div>
      )}

      {/* 📊 현재 승인 상태 */}
      {isConnected && (
        <div className="bg-gray-50 p-3 rounded text-sm">
          <h5 className="font-medium mb-2">현재 승인 상태</h5>
          <div className="space-y-1">
            <p>• USDC: {usdcAllowance ? `${Number(usdcAllowance) / 1e6} USDC 승인됨` : "미승인"} 
              {Number(usdcAllowance || 0) >= Number(usdcToApprove) * 1e6 && <span className="text-green-600"> ✅</span>}
            </p>
            <p>• PST: {pstAllowance ? `${Number(pstAllowance) / 1e18} PST 승인됨` : "미승인"}
              {Number(pstAllowance || 0) >= Number(pstToApprove) * 1e18 && <span className="text-green-600"> ✅</span>}
            </p>
            <p>• NFT: {nftApproved ? "전송 권한 승인됨" : "미승인"}
              {nftApproved && <span className="text-green-600"> ✅</span>}
            </p>
          </div>
        </div>
      )}

      {/* 🔓 승인 버튼들 */}
      <div className="space-y-3">
        {/* USDC 승인 */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-sm text-gray-600">USDC 승인 한도</label>
            <input 
              className="w-full border p-2 rounded" 
              value={usdcToApprove} 
              onChange={(e)=>setUsdcToApprove(e.target.value)}
              placeholder="100"
            />
          </div>
          <button 
            onClick={approveUSDC} 
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50" 
            disabled={pending20 || waiting20}
          >
            {pending20 || waiting20 ? "승인 중..." : "USDC 승인"}
          </button>
        </div>

        {/* PST 승인 */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-sm text-gray-600">PST 승인 한도</label>
            <input 
              className="w-full border p-2 rounded" 
              value={pstToApprove} 
              onChange={(e)=>setPstToApprove(e.target.value)}
              placeholder="1000"
            />
          </div>
          <button 
            onClick={approvePST} 
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50" 
            disabled={pending20 || waiting20 || !PST_ADDR}
          >
            {pending20 || waiting20 ? "승인 중..." : "PST 승인"}
          </button>
        </div>

        {/* NFT 승인 */}
        <button 
          onClick={approveNFT} 
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50" 
          disabled={pending1155 || waiting1155}
        >
          {pending1155 || waiting1155 ? "NFT 승인 중..." : "NFT 전송 권한 허용 (판매용)"}
        </button>
      </div>

      {/* 🎉 성공 메시지 */}
      {ok20 && <p className="text-green-600 text-sm">💰 토큰 승인 완료! ✅</p>}
      {ok1155 && <p className="text-green-600 text-sm">🎭 NFT 전송 권한 허용 완료! ✅</p>}
    </div>
  );
}
