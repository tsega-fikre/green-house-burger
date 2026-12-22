import { Router } from 'express';
import { getKitchenOrders, startPreparing, markReady } from '../controllers/kitchen.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate, authorize('KITCHEN', 'ADMIN'));

router.get('/orders', getKitchenOrders);
router.post('/orders/:orderId/prepare', startPreparing);
router.post('/orders/:orderId/ready', markReady);

export default router;
