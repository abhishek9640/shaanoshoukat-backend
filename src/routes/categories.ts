import { Router } from 'express';
import {
    getCategories,
    getCategoryBySlug,
    createCategory,
    updateCategory,
    deleteCategory,
} from '../controllers/categoryController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.post('/', authenticate, authorize('admin', 'editor'), createCategory);
router.put('/:id', authenticate, authorize('admin', 'editor'), updateCategory);
router.delete('/:id', authenticate, authorize('admin'), deleteCategory);

export default router;
