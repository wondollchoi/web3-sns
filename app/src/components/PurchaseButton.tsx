'use client';

/**
 * 💰 NFT 구매 버튼 컴포넌트
 * 
 * 스마트 컨트랙트를 통해 NFT를 구매하는 기능
 */

import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { toast } from 'sonner';
import { sepolia } from 'wagmi/chains';

// 스마트 컨트랙트 ABI (필요한 함수만)
const WEB3_SNS_ABI = [
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "buyPost",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

// USDC ABI (approve 함수)
const USDC_ABI = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}` || '0x3a7a0Ab865CEe201345c2537A5a2C47961947F98';
const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}` || '0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E';

interface PurchaseButtonProps {
  tokenId: number;
  price: number; // USDC (소수점)
  title: string;
  onSuccess?: () => void;
}

export default function PurchaseButton({ tokenId, price, title, onSuccess }: PurchaseButtonProps) {
  const { address, isConnected } = useAccount();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [step, setStep] = useState<'idle' | 'approving' | 'buying' | 'success'>('idle');

  // USDC approve
  const { 
    writeContract: approveUSDC, 
    data: approveHash,
    isPending: isApproving 
  } = useWriteContract();
  
  // NFT buyPost
  const { 
    writeContract: buyPost, 
    data: buyHash,
    isPending: isBuying 
  } = useWriteContract();

  // Approve 트랜잭션 대기
  const { isLoading: isApproveTxLoading, isSuccess: isApproveTxSuccess } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // Buy 트랜잭션 대기
  const { isLoading: isBuyTxLoading, isSuccess: isBuyTxSuccess } = useWaitForTransactionReceipt({
    hash: buyHash,
  });

  // 구매 처리
  const handlePurchase = async () => {
    if (!isConnected || !address) {
      toast.error('지갑을 연결해주세요');
      return;
    }

    if (price <= 0) {
      toast.error('가격 정보가 올바르지 않습니다');
      return;
    }

    const confirmed = window.confirm(
      `${title}\n\n가격: ${price.toFixed(2)} USDC\n\n구매하시겠습니까?`
    );

    if (!confirmed) return;

    try {
      setIsPurchasing(true);
      
      // Step 1: USDC Approve
      setStep('approving');
      toast.loading('USDC 승인 중...', { id: 'purchase' });

      const amountInWei = parseEther(price.toString()); // USDC는 18 decimals
      
      approveUSDC({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: 'approve',
        args: [CONTRACT_ADDRESS, amountInWei],
        chainId: sepolia.id,
      });

      // Approve 완료 대기 (useWaitForTransactionReceipt로 처리)
      // ... (자동으로 isApproveTxSuccess가 true가 됨)
      
    } catch (error: any) {
      console.error('구매 에러:', error);
      toast.error(error.message || '구매에 실패했습니다', { id: 'purchase' });
      setIsPurchasing(false);
      setStep('idle');
    }
  };

  // Approve 성공 시 Buy 실행
  useEffect(() => {
    if (isApproveTxSuccess && step === 'approving') {
      setStep('buying');
      toast.loading('NFT 구매 중...', { id: 'purchase' });

      buyPost({
        address: CONTRACT_ADDRESS,
        abi: WEB3_SNS_ABI,
        functionName: 'buyPost',
        args: [BigInt(tokenId)],
        chainId: sepolia.id,
      });
    }
  }, [isApproveTxSuccess, step, tokenId, buyPost]);

  // Buy 성공
  useEffect(() => {
    if (isBuyTxSuccess && step === 'buying') {
      setStep('success');
      toast.success('NFT 구매 완료! 🎉', { id: 'purchase' });
      setIsPurchasing(false);
      onSuccess?.();
    }
  }, [isBuyTxSuccess, step, onSuccess]);

  return (
    <button
      onClick={handlePurchase}
      disabled={isPurchasing || !isConnected}
      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isPurchasing ? (
        <>
          {step === 'approving' && '승인 중...'}
          {step === 'buying' && '구매 중...'}
        </>
      ) : (
        '구매하기'
      )}
    </button>
  );
}

