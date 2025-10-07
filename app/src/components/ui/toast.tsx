/**
 * Toast Provider using Sonner
 * 깔끔한 토스트 알림 시스템
 */

import { Toaster } from 'sonner';

export function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: 'white',
          color: '#1f2937',
          border: '1px solid #e5e7eb',
        },
        className: 'toast',
        duration: 3000,
      }}
      richColors
    />
  );
}
