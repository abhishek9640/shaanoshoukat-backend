import { Router } from 'express';
import {
    getProducts,
    getProductBySlug,
    createProduct,
    updateProduct,
    deleteProduct,
    getAdminProducts,
} from '../controllers/productController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

// Admin
router.get('/admin/all', authenticate, authorize('admin', 'editor'), getAdminProducts);
router.post('/', authenticate, authorize('admin', 'editor'), createProduct);
router.put('/:id', authenticate, authorize('admin', 'editor'), updateProduct);
router.delete('/:id', authenticate, authorize('admin'), deleteProduct);

export default router;
