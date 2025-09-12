// components/PostCard.tsx
import type { Post } from "@/lib/mock";
import Link from "next/link";

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="rounded-xl border p-4 mb-4 bg-white">
      <header className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-gray-200" />
        <div>
          <Link href={`/u/${post.author.handle}`} className="font-medium hover:underline">
            {post.author.name} <span className="text-gray-500">@{post.author.handle}</span>
          </Link>
          <div className="text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleString()}
          </div>
        </div>
      </header>

      {post.text && <p className="mt-3 text-sm">{post.text}</p>}

      {post.imageUrl && (
      <div className="mt-3">
        <img
          src={post.imageUrl}
          alt="post image"
          className="max-h-96 w-full rounded-lg border object-contain bg-gray-50"
        />
      </div>
      )}

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2 py-1">
            소유자: {post.owner}
          </span>
          <span className="rounded-full bg-gray-100 px-2 py-1">
            현재가: {post.price} {post.currency}
          </span>
        </div>
        <div className="text-gray-500">❤ {post.likes}</div>
      </div>
    </article>
  );
}
