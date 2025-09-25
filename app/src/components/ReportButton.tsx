"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import Modal from "./Modal";

interface ReportButtonProps {
  tokenId: number;
}

export default function ReportButton({ tokenId }: ReportButtonProps) {
  const { isConnected } = useAccount();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const reportReasons = [
    { value: "spam", label: "🚫 스팸 또는 반복 게시물" },
    { value: "inappropriate", label: "🔞 부적절한 콘텐츠" },
    { value: "copyright", label: "©️ 저작권 침해" },
    { value: "harassment", label: "😠 괴롭힘 또는 혐오 발언" },
    { value: "fake", label: "🔍 가짜 정보" },
    { value: "other", label: "🔧 기타" }
  ];

  const handleSubmit = async () => {
    if (!reason) {
      alert("신고 사유를 선택해주세요.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tokenId,
          reason,
          details
        })
      });

      const result = await response.json();

      if (result.success) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsOpen(false);
          setIsSuccess(false);
          setReason("");
          setDetails("");
        }, 2000);
      } else {
        alert(`신고 실패: ${result.error}`);
      }
    } catch (error) {
      console.error('Report submission error:', error);
      alert('신고 처리 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isConnected) {
    return null; // 로그인 안 한 사용자에게는 표시 안 함
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="text-red-600 hover:text-red-800 text-sm underline"
        title="이 게시물 신고하기"
      >
        🚨 신고
      </button>

      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="게시물 신고">
        {isSuccess ? (
          <div className="text-center space-y-4">
            <div className="text-green-600 text-lg">✅ 신고가 접수되었습니다</div>
            <p className="text-sm text-gray-600">
              검토 후 적절한 조치를 취하겠습니다.<br/>
              커뮤니티 가이드라인 준수에 협조해 주셔서 감사합니다.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                신고 사유를 선택해주세요
              </label>
              <div className="space-y-2">
                {reportReasons.map((r) => (
                  <label key={r.value} className="flex items-center">
                    <input
                      type="radio"
                      name="reason"
                      value={r.value}
                      checked={reason === r.value}
                      onChange={(e) => setReason(e.target.value)}
                      className="mr-2"
                    />
                    <span className="text-sm">{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                추가 설명 (선택사항)
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="구체적인 문제점을 설명해주세요..."
                className="w-full border border-gray-300 rounded-md p-2 text-sm"
                rows={3}
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1">
                {details.length}/500자
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <p className="text-xs text-yellow-800">
                ⚠️ <strong>주의사항:</strong><br/>
                • 허위 신고는 제재 대상입니다<br/>
                • 신고는 익명으로 처리됩니다<br/>
                • 결과는 별도 알림으로 안내됩니다
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                disabled={isSubmitting}
              >
                취소
              </button>
              <button
                onClick={handleSubmit}
                disabled={!reason || isSubmitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isSubmitting ? "처리 중..." : "신고하기"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
