import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadMenuImage } from '../middleware/upload.middleware.js';

const router = Router();

// Generic image upload for admin use (menu images, etc.)
router.post('/image', authenticate, authorize('ADMIN'), uploadMenuImage, (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ url: `/uploads/menu/${req.file.filename}` });
});

export default router;
