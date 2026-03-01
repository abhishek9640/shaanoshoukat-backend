import { Router } from 'express';
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    getUsers,
    updateUserRole,
    getDashboardStats,
} from '../controllers/userController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Wishlist
router.get('/wishlist', authenticate, getWishlist);
router.post('/wishlist/:productId', authenticate, addToWishlist);
router.delete('/wishlist/:productId', authenticate, removeFromWishlist);

// Admin
router.get('/', authenticate, authorize('admin'), getUsers);
router.put('/:id/role', authenticate, authorize('admin'), updateUserRole);
router.get('/dashboard/stats', authenticate, authorize('admin', 'editor'), getDashboardStats);

export default router;
