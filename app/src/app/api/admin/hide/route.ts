/**
 * 👑 관리자 전용 - 콘텐츠 숨김/복구 API
 */

import { NextRequest, NextResponse } from "next/server";
import { hideContent, restoreContent, getContentStatus } from "@/lib/content-visibility";

// 🔒 관리자 인증 (실제로는 JWT 검증)
function isAdmin(request: NextRequest): boolean {
  const adminKey = request.headers.get('x-admin-key');
  return adminKey === process.env.ADMIN_SECRET_KEY; // 환경변수로 관리
}

// 🙈 콘텐츠 숨김
export async function POST(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({
        success: false,
        error: "관리자 권한이 필요합니다."
      }, { status: 403 });
    }
    
    const { tokenId, reason, duration } = await request.json();
    
    if (!tokenId || !reason) {
      return NextResponse.json({
        success: false,
        error: "토큰 ID와 숨김 사유는 필수입니다."
      }, { status: 400 });
    }
    
    const adminAddress = request.headers.get('x-admin-address') || 'admin';
    
    const success = await hideContent(
      parseInt(tokenId),
      reason,
      adminAddress,
      duration ? parseInt(duration) : undefined
    );
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: `토큰 ${tokenId}이(가) 숨겨졌습니다.`
      });
    } else {
      return NextResponse.json({
        success: false,
        error: "콘텐츠 숨김 처리에 실패했습니다."
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Admin hide API error:', error);
    
    return NextResponse.json({
      success: false,
      error: "서버 오류가 발생했습니다."
    }, { status: 500 });
  }
}

// 👀 콘텐츠 복구
export async function PUT(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({
        success: false,
        error: "관리자 권한이 필요합니다."
      }, { status: 403 });
    }
    
    const { tokenId, reason } = await request.json();
    
    if (!tokenId || !reason) {
      return NextResponse.json({
        success: false,
        error: "토큰 ID와 복구 사유는 필수입니다."
      }, { status: 400 });
    }
    
    const adminAddress = request.headers.get('x-admin-address') || 'admin';
    
    const success = await restoreContent(
      parseInt(tokenId),
      adminAddress,
      reason
    );
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: `토큰 ${tokenId}이(가) 복구되었습니다.`
      });
    } else {
      return NextResponse.json({
        success: false,
        error: "콘텐츠 복구 처리에 실패했습니다."
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('Admin restore API error:', error);
    
    return NextResponse.json({
      success: false,
      error: "서버 오류가 발생했습니다."
    }, { status: 500 });
  }
}

// 📊 콘텐츠 상태 조회
export async function GET(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({
        success: false,
        error: "관리자 권한이 필요합니다."
      }, { status: 403 });
    }
    
    const url = new URL(request.url);
    const tokenId = url.searchParams.get('tokenId');
    
    if (!tokenId) {
      return NextResponse.json({
        success: false,
        error: "토큰 ID가 필요합니다."
      }, { status: 400 });
    }
    
    const status = await getContentStatus(parseInt(tokenId));
    
    return NextResponse.json({
      success: true,
      data: status
    });
    
  } catch (error) {
    console.error('Admin status API error:', error);
    
    return NextResponse.json({
      success: false,
      error: "상태 조회 중 오류가 발생했습니다."
    }, { status: 500 });
  }
}
