import { Router } from 'express';
import { getMyDeliveries, startDelivery, markDelivered, getDeliveryHistory } from '../controllers/driver.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadDeliveryPhoto } from '../middleware/upload.middleware.js';

const router = Router();

router.use(authenticate, authorize('DRIVER'));

router.get('/deliveries', getMyDeliveries);
router.get('/history', getDeliveryHistory);
router.post('/deliveries/:orderId/start', startDelivery);
router.post('/deliveries/:orderId/delivered', uploadDeliveryPhoto, markDelivered);

export default router;
