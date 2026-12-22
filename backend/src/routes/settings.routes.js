import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadLogo } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getSettings); // Public - needed for payment info on checkout
router.put('/', authenticate, authorize('ADMIN'), uploadLogo, updateSettings);

export default router;
