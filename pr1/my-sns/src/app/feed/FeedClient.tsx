// app/feed/FeedClient.tsx
"use client";

import { useState } from "react";
import { getFeed } from "@/lib/mock";
import type { Post } from "@/lib/mock";
import PostCard from "@/components/PostCard";
import NewPostForm from "@/components/NewPostForm";

export default function FeedClient() {
  const [posts, setPosts] = useState<Post[]>(() => getFeed());

  return (
    <main className="mx-auto max-w-3xl p-6">
      <NewPostForm
        onAdd={(p) => setPosts((prev) => [p, ...prev])}
      />
      <h2 className="text-xl font-semibold mb-4">피드</h2>
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </main>
  );
}
