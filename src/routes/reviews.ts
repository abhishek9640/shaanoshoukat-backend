import { Router } from 'express';
import { getProductReviews, createReview, approveReview, deleteReview } from '../controllers/reviewController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/:productId', getProductReviews);
router.post('/', authenticate, createReview);
router.put('/:id/approve', authenticate, authorize('admin', 'editor'), approveReview);
router.delete('/:id', authenticate, authorize('admin'), deleteReview);

export default router;
