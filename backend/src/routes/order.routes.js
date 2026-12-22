import { Router } from 'express';
import { placeDineInOrder, placeDeliveryOrder, submitPaymentProof, trackOrder, confirmDelivery, getMyOrders } from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadReceipt } from '../middleware/upload.middleware.js';

const router = Router();

// Public (guests can order too)
router.post('/dine-in', placeDineInOrder);
router.post('/delivery', placeDeliveryOrder);
router.get('/track/:orderId', trackOrder);

// Payment proof submission
router.post('/:orderId/payment-proof', uploadReceipt, submitPaymentProof);

// Authenticated customer routes
router.get('/my', authenticate, getMyOrders);
router.post('/:orderId/confirm-delivery', authenticate, confirmDelivery);

export default router;
