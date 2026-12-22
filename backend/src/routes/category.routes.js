import { Router } from 'express';
import { getCategories, getAllCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadMenuImage } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getCategories);
router.get('/all', authenticate, authorize('ADMIN'), getAllCategories);
router.post('/', authenticate, authorize('ADMIN'), uploadMenuImage, createCategory);
router.put('/:id', authenticate, authorize('ADMIN'), uploadMenuImage, updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCategory);

export default router;
