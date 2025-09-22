"use client";

/**
 * 🔗 지갑 연결 버튼 컴포넌트
 * 
 * 왜 별도 파일로 분리했는가?
 * 1. Next.js 15 App Router에서 Server Component와 Client Component 분리
 * 2. ConnectKit은 클라이언트에서만 동작해야 함
 * 3. dynamic import를 클라이언트 컴포넌트에서 사용
 */

import dynamic from "next/dynamic";

// ConnectKit 동적 로드 (클라이언트 전용)
const ConnectKitButton = dynamic(
  () => import("connectkit").then((mod) => mod.ConnectKitButton),
  { 
    ssr: false,
    loading: () => (
      <div className="bg-neutral-200 text-neutral-600 px-4 py-2 rounded-lg">
        지갑 연결 중...
      </div>
    )
  }
);

export default function WalletButton() {
  return <ConnectKitButton />;
}
