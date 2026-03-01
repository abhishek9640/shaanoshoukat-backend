import { Router } from 'express';
import {
    createOrder,
    verifyPayment,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
} from '../controllers/orderController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, createOrder);
router.post('/verify-payment', authenticate, verifyPayment);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/:id', authenticate, getOrderById);

// Admin
router.get('/', authenticate, authorize('admin', 'editor'), getAllOrders);
router.put('/:id/status', authenticate, authorize('admin', 'editor'), updateOrderStatus);

export default router;
