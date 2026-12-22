import { Router } from 'express';
import { getAllMenuItems, getMenuItemById, createMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability } from '../controllers/menu.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadMenuImage } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getAllMenuItems);
router.get('/:id', getMenuItemById);
router.post('/', authenticate, authorize('ADMIN'), uploadMenuImage, createMenuItem);
router.put('/:id', authenticate, authorize('ADMIN'), uploadMenuImage, updateMenuItem);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteMenuItem);
router.patch('/:id/toggle', authenticate, authorize('ADMIN'), toggleAvailability);

export default router;
