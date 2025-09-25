/**
 * 👥 사용자 신고 API
 * 
 * 커뮤니티 기반 모더레이션의 핵심
 */

import { NextRequest, NextResponse } from "next/server";
import { reportContent } from "@/lib/moderation-simple";

export async function POST(request: NextRequest) {
  try {
    const { tokenId, reason, details } = await request.json();
    
    // 🔍 입력 검증
    if (!tokenId || !reason) {
      return NextResponse.json({
        success: false,
        error: "토큰 ID와 신고 사유는 필수입니다."
      }, { status: 400 });
    }
    
    // 사용자 주소 추출 (실제로는 JWT 토큰에서)
    const reporterAddress = request.headers.get('x-user-address') || '0x0000000000000000000000000000000000000000';
    
    if (reporterAddress === '0x0000000000000000000000000000000000000000') {
      return NextResponse.json({
        success: false,
        error: "로그인이 필요합니다."
      }, { status: 401 });
    }
    
    // 📝 신고 처리
    const success = await reportContent(
      parseInt(tokenId),
      reporterAddress,
      reason,
      details
    );
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: "신고가 접수되었습니다. 검토 후 조치하겠습니다."
      });
    } else {
      return NextResponse.json({
        success: false,
        error: "신고 처리 중 오류가 발생했습니다."
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Report API error:', error);
    
    return NextResponse.json({
      success: false,
      error: "서버 오류가 발생했습니다."
    }, { status: 500 });
  }
}

// 📊 신고 통계 조회 (관리자용)
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const tokenId = url.searchParams.get('tokenId');
    
    if (!tokenId) {
      return NextResponse.json({
        success: false,
        error: "토큰 ID가 필요합니다."
      }, { status: 400 });
    }
    
    // 실제로는 DB에서 조회
    const mockStats = {
      tokenId: parseInt(tokenId),
      reportCount: Math.floor(Math.random() * 10),
      reasons: ['spam', 'inappropriate', 'copyright'],
      status: 'under_review',
      lastReportedAt: new Date().toISOString()
    };
    
    return NextResponse.json({
      success: true,
      data: mockStats
    });
    
  } catch (error) {
    console.error('Report stats error:', error);
    
    return NextResponse.json({
      success: false,
      error: "통계 조회 중 오류가 발생했습니다."
    }, { status: 500 });
  }
}
