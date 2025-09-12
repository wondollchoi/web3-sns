// app/feed/page.tsx
import Nav from "@/components/Nav";
import PostCard from "@/components/PostCard";
import { getFeed } from "@/lib/mock";

export default function FeedPage() {
  const posts = getFeed();
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl p-6">
        <h2 className="text-xl font-semibold mb-4">피드</h2>
        {posts.map(p => <PostCard key={p.id} post={p} />)}
      </main>
    </>
  );
}
