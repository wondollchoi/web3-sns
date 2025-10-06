'use client';

import WebLayout from '@/components/WebLayout';

export default function SearchPage() {
  return (
    <WebLayout title="검색">
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">검색</h1>
        <p className="text-gray-600">검색 기능은 곧 추가될 예정입니다!</p>
      </div>
    </WebLayout>
  );
}