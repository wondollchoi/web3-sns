'use client';

import { useState } from 'react';
import { Web3Storage } from 'web3.storage';

declare global {
  interface Window {
    ethereum?: any;
  }
}

interface MetadataAttribute {
  trait_type: string;
  value: string;
}

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: MetadataAttribute[];
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [account, setAccount] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);

  // MetaMask 연결
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        setAccount(accounts[0]);
        setIsConnected(true);
        setUploadStatus('✅ 지갑 연결됨!');
      } else {
        alert('MetaMask를 설치해주세요!');
      }
    } catch (error) {
      console.error('지갑 연결 실패:', error);
      setUploadStatus('❌ 지갑 연결 실패');
    }
  };

  // 파일 선택 핸들러
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploadStatus(`📁 파일 선택됨: ${selectedFile.name}`);
    }
  };

  // IPFS 업로드 함수
  const uploadToIPFS = async (fileToUpload: File): Promise<string> => {
    const client = new Web3Storage({ 
      token: process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN || 'YOUR_WEB3_STORAGE_TOKEN' 
    });

    const cid = await client.put([fileToUpload], {
      name: fileToUpload.name,
      maxRetries: 3
    });

    return `https://${cid}.ipfs.w3s.link/${fileToUpload.name}`;
  };

  // 메타데이터 JSON 생성 및 IPFS 업로드
  const uploadMetadata = async (imageUrl: string): Promise<string> => {
    const metadata: NFTMetadata = {
      name: title,
      description: description,
      image: imageUrl,
      attributes: [
        { trait_type: "Creator", value: account },
        { trait_type: "Platform", value: "Web3-SNS" },
        { trait_type: "Type", value: file?.type || "unknown" }
      ]
    };

    const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: 'application/json'
    });
    const metadataFile = new File([metadataBlob], 'metadata.json');

    const client = new Web3Storage({ 
      token: process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN || 'YOUR_WEB3_STORAGE_TOKEN' 
    });

    const cid = await client.put([metadataFile], {
      name: 'metadata.json',
      maxRetries: 3
    });

    return `https://${cid}.ipfs.w3s.link/metadata.json`;
  };

  // 컨트랙트 호출 함수 (임시 - 실제 컨트랙트 연동 필요)
  const mintNFT = async (metadataUri: string) => {
    try {
      // TODO: 실제 컨트랙트 ABI와 주소로 교체 필요
      const contractAddress = '0x...'; // 배포된 컨트랙트 주소
      const abi = [
        {
          "inputs": [{"internalType": "string", "name": "contentURI", "type": "string"}],
          "name": "createPost",
          "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
          "stateMutability": "nonpayable",
          "type": "function"
        }
      ];

      // 트랜잭션 데이터 인코딩 (간단한 예시)
      const txData = {
        to: contractAddress,
        data: '0x...' // createPost(metadataUri) 함수 호출 데이터
      };

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [txData],
      });

      return txHash;
    } catch (error) {
      console.error('민팅 실패:', error);
      throw error;
    }
  };

  // 전체 업로드-민팅 프로세스
  const handleUploadAndMint = async () => {
    if (!file || !title || !description || !isConnected) {
      alert('모든 필드를 입력하고 지갑을 연결해주세요!');
      return;
    }

    setIsUploading(true);
    
    try {
      // 1. 파일을 IPFS에 업로드
      setUploadStatus('📤 파일을 IPFS에 업로드 중...');
      const imageUrl = await uploadToIPFS(file);
      console.log('이미지 IPFS URL:', imageUrl);

      // 2. 메타데이터 JSON 생성 및 IPFS 업로드
      setUploadStatus('📋 메타데이터를 IPFS에 업로드 중...');
      const metadataUrl = await uploadMetadata(imageUrl);
      console.log('메타데이터 IPFS URL:', metadataUrl);

      // 3. 스마트 컨트랙트에 민팅 요청
      setUploadStatus('⛏️ NFT 민팅 중...');
      // const txHash = await mintNFT(metadataUrl);
      
      // 임시로 성공 메시지 (실제 컨트랙트 연동 후 제거)
      setUploadStatus(`🎉 업로드 완료!
📁 파일: ${imageUrl}
📋 메타데이터: ${metadataUrl}
⛏️ 민팅: 컨트랙트 연동 예정`);

    } catch (error: any) {
      console.error('업로드 실패:', error);
      setUploadStatus(`❌ 업로드 실패: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          🎨 Web3-SNS 업로드
        </h1>

        {/* 지갑 연결 섹션 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">💳 지갑 연결</h2>
          
          {!isConnected ? (
            <button
              onClick={connectWallet}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              🦊 MetaMask 연결
            </button>
          ) : (
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 font-medium">✅ 연결됨</span>
              <span className="text-sm text-gray-600 font-mono">
                {account.slice(0, 8)}...{account.slice(-6)}
              </span>
            </div>
          )}
        </div>

        {/* 파일 업로드 섹션 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">📁 파일 업로드</h2>
          
          <div className="space-y-4">
            {/* 파일 선택 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                파일 선택 (이미지/비디오/오디오)
              </label>
              <input
                type="file"
                accept="image/*,video/*,audio/*"
                onChange={handleFileChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              {file && (
                <p className="text-sm text-gray-500 mt-1">
                  선택된 파일: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* 제목 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                제목
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="게시물 제목을 입력하세요"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* 설명 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                설명
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="게시물에 대한 설명을 입력하세요"
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* 업로드 버튼 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <button
            onClick={handleUploadAndMint}
            disabled={!file || !title || !description || !isConnected || isUploading}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold py-4 px-6 rounded-lg transition duration-200"
          >
            {isUploading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                업로드 중...
              </span>
            ) : (
              '🚀 IPFS 업로드 & NFT 민팅'
            )}
          </button>
        </div>

        {/* 상태 표시 */}
        {uploadStatus && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-3">📊 업로드 상태</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {uploadStatus}
              </pre>
            </div>
          </div>
        )}

        {/* 안내 사항 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
          <h3 className="text-blue-800 font-semibold mb-2">📋 업로드 프로세스</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
            <li>MetaMask 지갑 연결</li>
            <li>파일 선택 (이미지/비디오/오디오)</li>
            <li>제목과 설명 입력</li>
            <li>IPFS에 파일 업로드</li>
            <li>NFT 메타데이터 생성 및 IPFS 업로드</li>
            <li>스마트 컨트랙트에 민팅 요청</li>
          </ol>
          <p className="text-xs text-blue-600 mt-2">
            💡 Web3.Storage API 키가 필요합니다. 환경변수에 NEXT_PUBLIC_WEB3_STORAGE_TOKEN을 설정하세요.
          </p>
        </div>
      </div>
    </main>
  );
}
