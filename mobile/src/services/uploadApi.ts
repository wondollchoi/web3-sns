/**
 * Upload API Service
 *
 * 백엔드 /api/upload 엔드포인트와 통신
 */

import api from './api';

export interface PresignedUrlResponse {
  presignedUrl: string;
  publicUrl: string;
  fileName: string;
  expiresIn: number;
}

/**
 * 비디오 업로드용 Presigned URL 생성
 */
export const getVideoPresignedUrl = async (
  fileName: string,
  fileType: string,
  fileSize: number
): Promise<PresignedUrlResponse> => {
  const response = await api.post('/upload/presigned-url', {
    fileName,
    fileType,
    fileSize,
  });
  return response.data.data;
};

/**
 * 썸네일 업로드용 Presigned URL 생성
 */
export const getThumbnailPresignedUrl = async (
  fileName: string,
  fileType: string
): Promise<PresignedUrlResponse> => {
  const response = await api.post('/upload/thumbnail', {
    fileName,
    fileType,
  });
  return response.data.data;
};

/**
 * Presigned URL로 파일 업로드
 */
export const uploadToPresignedUrl = async (
  presignedUrl: string,
  file: Blob | File,
  contentType: string
): Promise<void> => {
  await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': contentType,
    },
  });
};
