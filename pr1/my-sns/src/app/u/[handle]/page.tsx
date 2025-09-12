// app/u/[handle]/page.tsx
import Nav from "@/components/Nav";
import PostCard from "@/components/PostCard";
import { getPostsByHandle, getUserByHandle } from "@/lib/mock";

type Props = { params: { handle: string } };

export default function ProfilePage({ params }: Props) {
  const user = getUserByHandle(params.handle);
  const posts = getPostsByHandle(params.handle);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl p-6">
        {!user ? (
          <div className="text-gray-500">존재하지 않는 사용자입니다.</div>
        ) : (
          <>
            <section className="mb-6">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-full bg-gray-200" />
                <div>
                  <h1 className="text-xl font-bold">{user.name}</h1>
                  <div className="text-gray-500">@{user.handle}</div>
                </div>
              </div>
              {/* 상장/계정 토큰/가격 영역은 나중에 붙일 예정 */}
            </section>

            <section>
              <h3 className="font-semibold mb-3">게시물</h3>
              {posts.length === 0 ? (
                <div className="text-sm text-gray-500">게시물이 없습니다.</div>
              ) : (
                posts.map(p => <PostCard key={p.id} post={p} />)
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
