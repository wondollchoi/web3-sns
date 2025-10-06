import { type NextRequest, NextResponse } from 'next/server';
// import { updateSession } from '@/lib/supabase/middleware';

/**
 * Middleware - Supabase 인증 비활성화
 * 이 프로젝트는 지갑 기반 인증을 사용하므로 Supabase 인증은 필요하지 않습니다.
 */
export async function middleware(request: NextRequest) {
  // Supabase 인증 체크 비활성화 - 지갑 기반 인증 사용
  // return await updateSession(request);

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
