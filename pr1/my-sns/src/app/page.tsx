// app/page.tsx
import Nav from "@/components/Nav";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="text-2xl font-bold">WS Social — 베타 준비중</h1>
        <p className="mt-2 text-sm text-gray-500">
          상단 네비로 피드/프로필 이동 가능. 이제 카드 리스트를 붙일게요.
        </p>
      </main>
    </>
  );
}
