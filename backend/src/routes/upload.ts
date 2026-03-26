import { Router } from 'express';
import { PinataSDK } from 'pinata';
import multer from 'multer';
import { authMiddleware, authenticateToken } from '../middleware/auth';
import axios from 'axios';
import FormData from 'form-data';
import crypto from 'crypto';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /api/upload/ipfs
 * Upload file to IPFS via Pinata
 */
router.post(
  '/ipfs',
  authMiddleware,
  upload.single('file'),
  async (req, res): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file provided' });
        return;
      }

      // Upload to Pinata using direct API
      const formData = new FormData();
      formData.append('file', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });

      const pinataResponse = await axios.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            Authorization: `Bearer ${process.env.PINATA_JWT}`,
          },
          maxBodyLength: Infinity,
        }
      );

      const ipfsHash = pinataResponse.data.IpfsHash;
      const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;

      res.json({
        success: true,
        hash: ipfsHash,
        url: ipfsUrl,
        size: req.file.size,
        mimeType: req.file.mimetype,
      });
    } catch (error) {
      console.error('IPFS upload error:', error);
      res.status(500).json({ error: 'Failed to upload to IPFS' });
    }
  }
);

/**
 * POST /api/upload/presigned-url
 * Generate presigned URL for video upload (S3/R2)
 * Phase 0.5: Battle video upload
 */
router.post('/presigned-url', authenticateToken, async (req, res): Promise<void> => {
  try {
    const { fileName, fileType, fileSize } = req.body;

    if (!fileName || !fileType) {
      res.status(400).json({
        success: false,
        error: 'File name and type are required'
      });
      return;
    }

    // 파일 크기 제한 (100MB)
    const maxSize = 100 * 1024 * 1024;
    if (fileSize && fileSize > maxSize) {
      res.status(400).json({
        success: false,
        error: `File size exceeds maximum allowed size (${maxSize} bytes)`
      });
      return;
    }

    // 비디오 파일 타입 검증
    const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo'];
    if (!allowedTypes.includes(fileType)) {
      res.status(400).json({
        success: false,
        error: 'Invalid file type. Only video files are allowed'
      });
      return;
    }

    // 고유 파일명 생성
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = fileName.split('.').pop();
    const uniqueFileName = `battles/${timestamp}-${randomString}.${extension}`;

    // TODO: AWS S3 또는 Cloudflare R2 presigned URL 생성
    // 현재는 임시로 모의 URL 반환
    const presignedUrl = `https://upload.wdb.com/${uniqueFileName}`;
    const publicUrl = `https://cdn.wdb.com/${uniqueFileName}`;

    res.json({
      success: true,
      data: {
        presignedUrl, // 업로드용 URL
        publicUrl, // 공개 접근 URL
        fileName: uniqueFileName,
        expiresIn: 3600 // 1시간
      }
    });
  } catch (error) {
    console.error('Generate presigned URL error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate presigned URL'
    });
  }
});

/**
 * POST /api/upload/thumbnail
 * Generate thumbnail presigned URL
 */
router.post('/thumbnail', authenticateToken, async (req, res): Promise<void> => {
  try {
    const { fileName, fileType } = req.body;

    if (!fileName || !fileType) {
      res.status(400).json({
        success: false,
        error: 'File name and type are required'
      });
      return;
    }

    // 이미지 파일 타입 검증
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(fileType)) {
      res.status(400).json({
        success: false,
        error: 'Invalid file type. Only image files are allowed'
      });
      return;
    }

    // 고유 파일명 생성
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = fileName.split('.').pop();
    const uniqueFileName = `thumbnails/${timestamp}-${randomString}.${extension}`;

    // TODO: AWS S3 또는 Cloudflare R2 presigned URL 생성
    const presignedUrl = `https://upload.wdb.com/${uniqueFileName}`;
    const publicUrl = `https://cdn.wdb.com/${uniqueFileName}`;

    res.json({
      success: true,
      data: {
        presignedUrl,
        publicUrl,
        fileName: uniqueFileName,
        expiresIn: 3600
      }
    });
  } catch (error) {
    console.error('Generate thumbnail presigned URL error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate presigned URL'
    });
  }
});

export default router;
