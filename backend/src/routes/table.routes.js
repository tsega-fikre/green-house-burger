import { Router } from 'express';
import { getTables, getTableByQrToken, getTableByCode, createTable, updateTable, regenerateQr, deleteTable, printTableCard } from '../controllers/table.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/qr/:token', getTableByQrToken);   // Public – QR scan
router.get('/code/:code', getTableByCode);      // Public – manual code entry
router.get('/:id/print', authenticate, authorize('ADMIN'), printTableCard); // Print card
router.get('/', authenticate, authorize('ADMIN', 'WAITER'), getTables);
router.post('/', authenticate, authorize('ADMIN'), createTable);
router.put('/:id', authenticate, authorize('ADMIN'), updateTable);
router.post('/:id/regenerate-qr', authenticate, authorize('ADMIN'), regenerateQr);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteTable);

export default router;
