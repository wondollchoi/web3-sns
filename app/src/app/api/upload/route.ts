/**
 * 🌐 IPFS 업로드 API 라우트
 * 
 * DevOps 관점에서 중요한 설계 원칙들:
 * 1. 서버 사이드에서만 API 키 사용 (보안)
 * 2. 파일 크기 및 타입 검증 (리소스 보호)
 * 3. 에러 핸들링 및 로깅 (모니터링)
 * 4. 메타데이터 표준 준수 (호환성)
 */

import { NextRequest, NextResponse } from "next/server";
import { quickPreUploadCheck, backgroundContentAnalysis } from "@/lib/moderation-simple";
// 🔧 DevOps 팁: 안정적인 IPFS 업로드를 위한 간단한 구현
// 실제 프로덕션에서는 Pinata REST API 직접 호출 또는 다른 IPFS 서비스 사용

// 📏 DevOps 팁 #4: 리소스 제한 설정
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'video/mp4', 'video/webm', 'video/quicktime',
  'audio/mpeg', 'audio/wav', 'audio/ogg'
];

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

export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    // 🔑 0. 환경변수 검증
    if (!process.env.PINATA_JWT) {
      console.error('❌ PINATA_JWT environment variable is missing');
      return NextResponse.json({
        success: false,
        error: "서버 설정 오류: IPFS 업로드 서비스가 설정되지 않았습니다."
      }, { status: 500 });
    }

    // 📋 1. 요청 데이터 파싱
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const contentType = formData.get('contentType') as string;

    // 🚨 2. 입력 검증
    if (!file) {
      return NextResponse.json({
        success: false,
        error: "파일이 제공되지 않았습니다."
      }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({
        success: false,
        error: `파일 크기는 ${MAX_FILE_SIZE / 1024 / 1024}MB를 초과할 수 없습니다.`
      }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: `지원하지 않는 파일 형식입니다: ${file.type}`
      }, { status: 400 });
    }

    // ⚡ 3. 빠른 업로드 전 검증 (UX 우선!)
    console.log(`⚡ Quick pre-upload check for: ${file.name}`);
    
    // 사용자 주소 추출 (실제로는 JWT 토큰에서)
    const userAddress = request.headers.get('x-user-address') || '0x0000000000000000000000000000000000000000';
    
    const quickCheck = await quickPreUploadCheck(file, userAddress, {
      title,
      description
    });
    
    console.log(`🎯 Quick check result: ${quickCheck.canUpload ? 'PASS' : 'BLOCK'} (${quickCheck.processingTime}ms)`);
    
    // ❌ 즉시 차단해야 할 경우만 업로드 중단
    if (!quickCheck.canUpload) {
      return NextResponse.json({
        success: false,
        error: `업로드가 차단되었습니다: ${quickCheck.reasons.join(', ')}`,
        details: {
          reasons: quickCheck.reasons,
          processingTime: quickCheck.processingTime,
          canRetryAfter: '30초 후 다시 시도해주세요.'
        }
      }, { status: 429 }); // 429 Too Many Requests
    }

    // 🌐 4. IPFS에 메인 파일 업로드 (Pinata REST API)
    console.log(`📤 Uploading file: ${file.name} (${file.size} bytes) - Moderation passed!`);
    
    const fileFormData = new FormData();
    fileFormData.append('file', file);
    fileFormData.append('pinataMetadata', JSON.stringify({
      name: `${title} - ${file.name}`,
      keyvalues: {
        project: "web3-sns",
        contentType: contentType,
        uploadedAt: new Date().toISOString()
      }
    }));

    const fileUploadResponse = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PINATA_JWT}`,
      },
      body: fileFormData
    });

    if (!fileUploadResponse.ok) {
      const errorText = await fileUploadResponse.text();
      console.error('❌ Pinata file upload error:', {
        status: fileUploadResponse.status,
        statusText: fileUploadResponse.statusText,
        error: errorText,
        jwt: process.env.PINATA_JWT ? 'SET' : 'MISSING'
      });
      throw new Error(`Pinata upload failed (${fileUploadResponse.status}): ${errorText}`);
    }

    const fileUpload = await fileUploadResponse.json();
    const contentURI = `ipfs://${fileUpload.IpfsHash}`;
    console.log(`✅ File uploaded: ${contentURI}`);

    // 📝 5. NFT 메타데이터 생성 (ERC-1155 표준)
    const metadata = {
      name: title,
      description: description,
      image: contentURI,
      
      // 📊 추가 속성들
      attributes: [
        {
          trait_type: "Content Type",
          value: getContentTypeLabel(contentType)
        },
        {
          trait_type: "File Size",
          value: `${(file.size / 1024 / 1024).toFixed(2)} MB`
        },
        {
          trait_type: "Upload Date",
          value: new Date().toISOString().split('T')[0]
        }
      ],
      
      // 🏗️ Web3SNS 특화 메타데이터
      properties: {
        originalFilename: file.name,
        mimeType: file.type,
        platform: "web3-sns",
        version: "1.0"
      }
    };

    // 🌐 6. 메타데이터를 IPFS에 업로드
    const metadataFormData = new FormData();
    const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: 'application/json'
    });
    const metadataFile = new File([metadataBlob], 'metadata.json');
    metadataFormData.append('file', metadataFile);
    metadataFormData.append('pinataMetadata', JSON.stringify({
      name: `${title} - Metadata`,
      keyvalues: {
        project: "web3-sns",
        type: "metadata",
        contentHash: fileUpload.IpfsHash
      }
    }));

    const metadataUploadResponse = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PINATA_JWT}`,
      },
      body: metadataFormData
    });

    if (!metadataUploadResponse.ok) {
      const errorText = await metadataUploadResponse.text();
      console.error('❌ Pinata metadata upload error:', {
        status: metadataUploadResponse.status,
        statusText: metadataUploadResponse.statusText,
        error: errorText
      });
      throw new Error(`Metadata upload failed (${metadataUploadResponse.status}): ${errorText}`);
    }

    const metadataUpload = await metadataUploadResponse.json();
    const metadataURI = `ipfs://${metadataUpload.IpfsHash}`;
    console.log(`✅ Metadata uploaded: ${metadataURI}`);

    // 🔍 7. 백그라운드 분석 스케줄링 (비동기)
    // 업로드 완료 후 사후 검토 (사용자는 기다리지 않음)
    const tokenId = Math.floor(Math.random() * 1000000); // 실제로는 민팅 후 받은 tokenId
    backgroundContentAnalysis(contentURI, metadataURI, tokenId, userAddress)
      .catch(error => console.error('Background analysis failed:', error));

    // 🎉 8. 성공 응답 (빠른 업로드 완료!)
    return NextResponse.json({
      success: true,
      data: {
        contentURI,
        metadataURI,
        ipfsHash: fileUpload.IpfsHash,
        metadataHash: metadataUpload.IpfsHash,
        riskLevel: quickCheck.riskLevel,
        processingTime: quickCheck.processingTime
      }
    });

  } catch (error) {
    // 📊 DevOps 팁 #5: 에러 로깅 및 모니터링
    console.error('❌ IPFS Upload Error:', error);
    
    return NextResponse.json({
      success: false,
      error: "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
    }, { status: 500 });
  }
}

/**
 * 🏷️ 콘텐츠 타입을 사용자 친화적 라벨로 변환
 */
function getContentTypeLabel(contentType: string): string {
  const typeMap: Record<string, string> = {
    '0': 'Text',
    '1': 'Image', 
    '2': 'Video',
    '3': 'Audio',
    '4': 'Document'
  };
  
  return typeMap[contentType] || 'Unknown';
}

/**
 * 🔧 DevOps 인사이트:
 * 
 * 1. **API 보안**: JWT는 서버에서만 사용, 클라이언트에 노출 금지
 * 2. **파일 검증**: 크기, 타입, 악성코드 검사 필수
 * 3. **에러 처리**: 사용자에게는 간단히, 로그에는 상세히
 * 4. **모니터링**: 업로드 성공률, 평균 처리시간 추적
 * 5. **캐싱**: Pinata Gateway + CDN으로 글로벌 접근성 확보
 */
