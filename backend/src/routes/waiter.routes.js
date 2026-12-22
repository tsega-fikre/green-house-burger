import { Router } from 'express';
import { getMyTables, getMyOrders, acceptOrder, confirmAndSendToKitchen, markServed, completeOrder, callWaiter, freeTable } from '../controllers/waiter.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Public – customer calls waiter from table (no login required)
router.post('/call', callWaiter);

// All waiter actions require authentication
router.use(authenticate, authorize('WAITER'));

router.get('/tables', getMyTables);
router.get('/orders', getMyOrders);
router.post('/orders/:orderId/accept', acceptOrder);
router.post('/orders/:orderId/confirm', confirmAndSendToKitchen);
router.post('/orders/:orderId/served', markServed);
router.post('/orders/:orderId/complete', completeOrder);
router.post('/tables/:tableId/free', freeTable);

export default router;
