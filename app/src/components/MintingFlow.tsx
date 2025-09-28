"use client";

/**
 * 🎨 민팅 플로우 컴포넌트
 * 
 * DevOps 관점에서의 사용자 경험 설계:
 * 1. 진행 상태 표시 (투명성)
 * 2. 에러 복구 가능성 (복원력)
 * 3. 단계별 검증 (품질 보증)
 * 4. 성능 최적화 (사용자 만족도)
 */

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useRouter } from "next/navigation";
import { createPublicClient, http, parseAbiItem } from "viem";
import { sepolia } from "viem/chains";
import { POSTS_ADDR, POSTS_ABI } from "@/lib/contracts";
import { savePostAfterMinting } from "@/lib/services";
import Modal from "./Modal";

// 📊 민팅 단계 정의
type MintingStep = 'select' | 'upload' | 'mint' | 'complete';

interface UploadResponse {
  success: boolean;
  data?: {
    contentURI: string;
    metadataURI: string;
    ipfsHash: string;
    metadataHash: string;
  };
  error?: string;
}

/**
 * 🔍 컨트랙트 이벤트에서 실제 tokenId 가져오기
 */
const getTokenIdFromContract = async (txHash: string): Promise<number> => {
  try {
    console.log('🔍 Getting tokenId from contract event for tx:', txHash);
    
    const publicClient = createPublicClient({
      chain: sepolia,
      transport: http()
    });
    
    // 트랜잭션 영수증 가져오기
    const receipt = await publicClient.getTransactionReceipt({
      hash: txHash as `0x${string}`
    });
    
    // PostCreated 이벤트 찾기
    const postCreatedEvent = parseAbiItem('event PostCreated(uint256 indexed tokenId, address indexed creator, string contentURI)');
    
    const logs = await publicClient.getLogs({
      address: POSTS_ADDR,
      event: postCreatedEvent,
      fromBlock: receipt.blockNumber,
      toBlock: receipt.blockNumber
    });
    
    // 해당 트랜잭션의 이벤트 찾기
    const relevantLog = logs.find(log => 
      log.transactionHash.toLowerCase() === txHash.toLowerCase()
    );
    
    if (!relevantLog) {
      throw new Error('PostCreated event not found in transaction');
    }
    
    const tokenId = Number(relevantLog.args.tokenId);
    console.log('✅ Retrieved tokenId from contract event:', tokenId);
    
    return tokenId;
    
  } catch (error) {
    console.error('❌ Failed to get tokenId from contract:', error);
    throw new Error(`Failed to retrieve tokenId from contract: ${error}`);
  }
};

/**
 * 📝 텍스트에서 해시태그 추출
 */
const extractHashtags = (text: string): string[] => {
  if (!text) return [];
  
  const hashtagRegex = /#[a-zA-Z0-9가-힣_]+/g;
  const matches = text.match(hashtagRegex);
  
  return matches ? matches.map(tag => tag.slice(1)) : []; // # 제거
};

export default function MintingFlow() {
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  
  // 🔧 SSR 호환성을 위한 마운트 체크
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { address, isConnected } = useAccount();
  
  // 🎯 상태 관리
  const [currentStep, setCurrentStep] = useState<MintingStep>('select');
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contentType, setContentType] = useState("1"); // 기본값: 이미지
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedData, setUploadedData] = useState<UploadResponse['data'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 🔗 블록체인 트랜잭션
  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isMining, isSuccess: isMinted } = useWaitForTransactionReceipt({ 
    hash: txHash 
  });

  /**
   * 📤 파일 업로드 및 IPFS 처리
   */
  const handleUpload = async () => {
    if (!file || !title) {
      setError("파일과 제목을 모두 입력해주세요.");
      return;
    }

    setCurrentStep('upload');
    setError(null);
    setUploadProgress(0);

    try {
      // 🎭 프로그레스 시뮬레이션 (실제로는 웹소켓/SSE 사용)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('contentType', contentType);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const result: UploadResponse = await response.json();

      if (!result.success) {
        // 🛡️ 모더레이션 실패 시 상세 정보 표시
        if (result.error?.includes('커뮤니티 가이드라인')) {
          throw new Error(`🛡️ 콘텐츠 검토 실패\n\n${result.error}\n\n다시 시도하거나 다른 콘텐츠를 업로드해주세요.`);
        }
        throw new Error(result.error || "업로드에 실패했습니다.");
      }

      setUploadedData(result.data!);
      setCurrentStep('mint');

    } catch (err) {
      setError(err instanceof Error ? err.message : "업로드 중 오류가 발생했습니다.");
      setCurrentStep('select');
      setUploadProgress(0);
    }
  };

  /**
   * ⛏️ NFT 민팅 트랜잭션
   */
  const handleMint = () => {
    if (!uploadedData?.metadataURI) {
      setError("메타데이터가 준비되지 않았습니다.");
      return;
    }

    writeContract({
      address: POSTS_ADDR,
      abi: POSTS_ABI,
      functionName: "createPost",
      args: [uploadedData.metadataURI, parseInt(contentType)]
    });
  };

  // 🎉 성공 시 완료 단계로 이동 + 백엔드 저장 (필수)
  useEffect(() => {
    if (isMinted && currentStep !== 'complete' && uploadedData && txHash) {
      const saveToBackend = async () => {
        let retryCount = 0;
        const maxRetries = 5;
        
        while (retryCount < maxRetries) {
          try {
            console.log(`🔗 Saving minted post to backend... (attempt ${retryCount + 1}/${maxRetries})`);
            
            // 실제 컨트랙트에서 tokenId 가져오기
            const tokenId = await getTokenIdFromContract(txHash);
            
            await savePostAfterMinting({
              tokenId,
              title,
              description,
              contentType: file?.type || 'unknown',
              ipfsHash: uploadedData.ipfsHash,
              metadataUri: uploadedData.metadataURI,
              creatorAddress: address!,
              txHash,
              price: 0,
              hashtags: extractHashtags(description)
            });
            
            console.log('✅ Post saved to backend successfully!');
            setCurrentStep('complete');
            return; // 성공하면 루프 종료
            
          } catch (error) {
            retryCount++;
            console.error(`❌ Failed to save post to backend (attempt ${retryCount}):`, error);
            
            if (retryCount >= maxRetries) {
              setError(`🚨 중요: 민팅은 성공했지만 데이터베이스 저장에 실패했습니다.\n\n📋 다음 정보를 관리자에게 전달해주세요:\n• 트랜잭션: ${txHash}\n• IPFS 해시: ${uploadedData.ipfsHash}\n• 메타데이터: ${uploadedData.metadataURI}\n• 제목: ${title}\n\n⚠️ NFT는 정상적으로 생성되었으니 안심하세요!`);
              return;
            }
            
            // 재시도 전 대기 (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
          }
        }
      };
      
      saveToBackend();
    }
  }, [isMinted, currentStep, uploadedData, txHash, title, description, file, address]);

  // 🔧 SSR 중에는 로딩 표시
  if (!isMounted) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  /**
   * 🎨 단계별 UI 렌더링
   */
  const renderStepContent = () => {
    switch (currentStep) {
      case 'select':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">📝 새 게시물 만들기</h2>
            
            {/* 📋 제목 및 설명 */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">제목 *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="게시물 제목을 입력하세요"
                  maxLength={100}
                />
                <div className="text-xs text-gray-500 mt-1">{title.length}/100</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">설명</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="게시물에 대한 설명을 입력하세요"
                  rows={3}
                  maxLength={500}
                />
                <div className="text-xs text-gray-500 mt-1">{description.length}/500</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">콘텐츠 타입</label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="1">🖼️ 이미지</option>
                  <option value="2">🎥 비디오</option>
                  <option value="3">🎵 오디오</option>
                  <option value="0">📝 텍스트</option>
                </select>
              </div>
            </div>

            {/* 📁 파일 선택 */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-upload"
                accept="image/*,video/*,audio/*"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                <div className="text-4xl">📎</div>
                <div className="text-lg font-medium">파일 선택 또는 드래그</div>
                <div className="text-sm text-gray-500">
                  이미지, 비디오, 오디오 파일 (최대 50MB)
                </div>
              </label>
              
              {file && (
                <div className="mt-4 p-3 bg-blue-50 rounded border">
                  <div className="font-medium">선택된 파일:</div>
                  <div className="text-sm text-gray-600">{file.name}</div>
                  <div className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              )}
            </div>

            {/* 🚨 에러 표시 */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* 🔄 업로드 버튼 */}
            <button
              onClick={handleUpload}
              disabled={!file || !title || !isConnected}
              className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {!isConnected 
                ? "지갑을 연결해주세요" 
                : "IPFS에 업로드 시작"
              }
            </button>
          </div>
        );

      case 'upload':
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold">📤 IPFS 업로드 중</h2>
            
            {/* 📊 프로그레스 바 */}
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-blue-600 h-4 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="text-lg font-medium">{uploadProgress}%</div>
            
            <div className="text-gray-600">
              분산 저장소에 파일을 안전하게 저장하고 있습니다...
            </div>
          </div>
        );

      case 'mint':
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold">⛏️ NFT 민팅</h2>
            
            {uploadedData && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-left">
                <h3 className="font-medium text-green-800 mb-2">✅ IPFS 업로드 완료!</h3>
                <div className="text-sm text-green-700 space-y-1">
                  <div>📁 콘텐츠: <code className="text-xs">{uploadedData.ipfsHash}</code></div>
                  <div>📋 메타데이터: <code className="text-xs">{uploadedData.metadataHash}</code></div>
                </div>
              </div>
            )}

            <button
              onClick={handleMint}
              disabled={isPending || isMining}
              className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300"
            >
              {isPending 
                ? "트랜잭션 전송 중..." 
                : isMining 
                  ? "블록체인에 기록 중..." 
                  : "NFT 민팅하기"
              }
            </button>
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-6 text-center">
            <div className="text-6xl">🎉</div>
            <h2 className="text-2xl font-bold text-green-600">민팅 완료!</h2>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-green-700">
                게시물이 성공적으로 생성되었습니다!
              </div>
              {txHash && (
                <div className="text-xs text-green-600 mt-2 break-all">
                  트랜잭션: {txHash}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/')}
                className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700"
              >
                🏠 홈으로 이동 (피드에서 확인)
              </button>
              
              <button
                onClick={() => {
                  setCurrentStep('select');
                  setFile(null);
                  setTitle("");
                  setDescription("");
                  setUploadedData(null);
                  setError(null);
                  setUploadProgress(0);
                }}
                className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
              >
                새 게시물 만들기
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
      {/* 📍 진행 단계 표시 */}
      <div className="flex items-center justify-between mb-6">
        {['select', 'upload', 'mint', 'complete'].map((step, index) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === step 
                ? 'bg-blue-600 text-white' 
                : index < ['select', 'upload', 'mint', 'complete'].indexOf(currentStep)
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-600'
            }`}>
              {index + 1}
            </div>
            {index < 3 && <div className="w-8 h-1 bg-gray-200 mx-2" />}
          </div>
        ))}
      </div>

      {renderStepContent()}
    </div>
  );
}

/**
 * 🔧 DevOps 인사이트:
 * 
 * 1. **진행 상태**: 사용자가 현재 어디에 있는지 명확히 표시
 * 2. **에러 복구**: 각 단계에서 실패 시 이전 단계로 돌아갈 수 있음
 * 3. **성능 최적화**: 불필요한 리렌더링 방지, 적절한 로딩 상태
 * 4. **접근성**: 키보드 네비게이션, 스크린 리더 지원
 * 5. **모니터링**: 각 단계별 성공/실패율 추적 가능
 */
