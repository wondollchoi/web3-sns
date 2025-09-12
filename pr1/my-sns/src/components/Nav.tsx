// components/Nav.tsx
import Link from "next/link";

export default function Nav() {
  return (
    <header className="border-b">
      <nav className="mx-auto max-w-3xl flex items-center justify-between p-4">
        <Link href="/" className="font-bold text-lg">WS Social</Link>
        <div className="space-x-4 text-sm">
          <Link href="/feed" className="hover:underline">피드</Link>
          {/* 임시로 내 프로필을 ws로 가정 */}
          <Link href="/u/ws" className="hover:underline">내 프로필</Link>
        </div>
      </nav>
    </header>
  );
}