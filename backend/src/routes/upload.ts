import { Router } from 'express';
import { PinataSDK } from 'pinata';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth';
import axios from 'axios';
import FormData from 'form-data';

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

export default router;
