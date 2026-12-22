import { Router } from 'express';
import { submitRating, getRatings } from '../controllers/rating.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/', submitRating);
router.get('/', authenticate, authorize('ADMIN'), getRatings);

export default router;
