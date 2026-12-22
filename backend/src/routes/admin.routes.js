import { Router } from 'express';
import { getStaff, createStaff, updateStaff, deleteStaff, getAllOrders, verifyPayment, rejectPayment, assignDriver, getDashboardStats, getReports } from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/staff', getStaff);
router.post('/staff', createStaff);
router.put('/staff/:id', updateStaff);
router.delete('/staff/:id', deleteStaff);

router.get('/orders', getAllOrders);
router.post('/orders/:orderId/verify-payment', verifyPayment);
router.post('/orders/:orderId/reject-payment', rejectPayment);
router.post('/orders/:orderId/assign-driver', assignDriver);

router.get('/dashboard', getDashboardStats);
router.get('/reports', getReports);

export default router;
