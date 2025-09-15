import { NextRequest, NextResponse } from 'next/server';
import { Web3Storage } from 'web3.storage';

// 서버에서만 접근 가능한 API 키
const WEB3_STORAGE_TOKEN = process.env.WEB3_STORAGE_TOKEN;

if (!WEB3_STORAGE_TOKEN) {
  console.error('WEB3_STORAGE_TOKEN이 설정되지 않았습니다!');
}

export async function POST(request: NextRequest) {
  try {
    // 요청에서 파일 데이터 추출
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: '파일이 없습니다.' },
        { status: 400 }
      );
    }

    // 파일 크기 제한 (10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: '파일 크기가 10MB를 초과합니다.' },
        { status: 400 }
      );
    }

    // 허용된 파일 타입 체크
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/webm',
      'audio/mpeg', 'audio/wav', 'audio/ogg'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: '지원하지 않는 파일 형식입니다.' },
        { status: 400 }
      );
    }

    console.log(`📁 파일 업로드 시작: ${file.name} (${file.size} bytes)`);

    // Web3.Storage 클라이언트 생성 (서버에서만)
    const client = new Web3Storage({ 
      token: WEB3_STORAGE_TOKEN || 'temp_token' 
    });

    // IPFS에 파일 업로드
    const cid = await client.put([file], {
      name: file.name,
      maxRetries: 3,
      wrapWithDirectory: false
    });

    const ipfsUrl = `https://${cid}.ipfs.w3s.link/${file.name}`;
    
    console.log(`✅ IPFS 업로드 완료: ${ipfsUrl}`);

    return NextResponse.json({
      success: true,
      cid: cid,
      ipfsUrl: ipfsUrl,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });

  } catch (error: any) {
    console.error('IPFS 업로드 실패:', error);
    return NextResponse.json(
      { 
        error: 'IPFS 업로드에 실패했습니다.',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

// GET 요청 처리 (상태 확인용)
export async function GET() {
  return NextResponse.json({
    message: 'IPFS 업로드 API',
    status: 'ready',
    tokenConfigured: !!WEB3_STORAGE_TOKEN
  });
}
