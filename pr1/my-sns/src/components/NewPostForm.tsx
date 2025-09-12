"use client";

import { useMemo, useState } from "react";
import type { User, Post } from "@/lib/mock";
import { mockUploadToIPFS, toGatewayUrl } from "@/lib/ipfsMock";

type Props = { onAdd: (post: Post) => void };

export default function NewPostForm({ onAdd }: Props) {
  const [text, setText] = useState("");
  const [price, setPrice] = useState<string>("1.0");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 로컬 미리보기 URL
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );

  // 임시 현재 사용자
  const currentUser: User = { id: "me", handle: "ws", name: "Woonsok" };

  const canPost =
    !isUploading &&
    text.trim().length > 0 &&
    text.trim().length <= 280 &&
    Number(price) >= 0;

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return setFile(null);
    // 간단한 제한(필요시 확장자/용량 조건 추가)
    if (!f.type.startsWith("image/")) {
      setError("이미지 파일만 업로드할 수 있어요.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("파일은 최대 5MB까지 업로드할 수 있어요.");
      return;
    }
    setError(null);
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPost) return;

    setError(null);
    setIsUploading(true);

    try {
      let imageUrl: string | undefined = undefined;

      if (file) {
        const cid = await mockUploadToIPFS(file); // ← 모의 업로드
        imageUrl = toGatewayUrl(cid);             // 게이트웨이 URL로 표시
      }

      const post: Post = {
        id: "loc-" + Date.now().toString(),
        author: currentUser,
        text: text.trim(),
        imageUrl,
        createdAt: new Date().toISOString(),
        owner: "you(temporary)",
        price: Number(price) || 0,
        currency: "USDC",
        likes: 0,
      };

      onAdd(post);
      setText("");
      setPrice("1.0");
      setFile(null);
    } catch (err) {
      setError("업로드 중 오류가 발생했어요. 다시 시도해 주세요.");
    } finally {
      setIsUploading(false);
    }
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

      {/* 이미지 선택 */}
      <div className="mt-2 flex items-center justify-between">
        <label className="text-sm text-gray-600">
          이미지(선택):
          <input
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="ml-2 text-sm"
          />
        </label>
        <div className="text-sm text-gray-500">{text.length}/280</div>
      </div>

      {/* 미리보기 */}
      {previewUrl && (
        <div className="mt-3">
          <div className="text-xs text-gray-500 mb-1">미리보기</div>
          {/* 외부 도메인 이미지가 나중에 들어올 수 있으므로 지금은 <img> 사용 */}
          <img
            src={previewUrl}
            alt="preview"
            className="max-h-60 rounded-lg border object-contain"
          />
        </div>
      )}

      {/* 가격/버튼 */}
      <div className="mt-3 flex items-center justify-between text-sm">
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
        <button
          type="submit"
          disabled={!canPost}
          className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-40"
        >
          {isUploading ? "업로드 중..." : "올리기"}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </form>
  );
}
