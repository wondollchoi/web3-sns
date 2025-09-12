// components/NewPostForm.tsx
"use client";

import { useState } from "react";
import type { User, Post } from "@/lib/mock";

type Props = {
  onAdd: (post: Post) => void;
};

export default function NewPostForm({ onAdd }: Props) {
  const [text, setText] = useState("");
  const [price, setPrice] = useState<string>("1.0");

  // 임시 "현재 사용자"
  const currentUser: User = { id: "me", handle: "ws", name: "Woonsok" };

  const canPost =
    text.trim().length > 0 && text.trim().length <= 280 && Number(price) >= 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPost) return;

    const post: Post = {
      id: "loc-" + Date.now().toString(),
      author: currentUser,
      text: text.trim(),
      createdAt: new Date().toISOString(),
      owner: "you(temporary)",     // 추후 지갑/소유자 연동
      price: Number(price) || 0,
      currency: "USDC",
      likes: 0,
    };

    onAdd(post);
    setText("");
    setPrice("1.0");
  };

  return (
    <form onSubmit={submit} className="mb-4 rounded-xl border p-4 bg-white">
      <div className="text-sm text-gray-600 mb-2">새 게시물</div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={280}
        placeholder="무슨 생각을 하고 있나요?"
        className="w-full resize-none rounded-md border p-2 outline-none focus:ring"
      />
      <div className="mt-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <label className="text-gray-600">가격(USDC)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-24 rounded-md border p-1 text-right"
          />
        </div>
        <div className="text-gray-500">{text.length}/280</div>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={!canPost}
          className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-40"
        >
          올리기
        </button>
      </div>
    </form>
  );
}
