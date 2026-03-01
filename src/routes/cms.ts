import { Router } from 'express';
import { getCMSBlock, getAllCMSBlocks, upsertCMSBlock, getHomepageContent } from '../controllers/cmsController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public
router.get('/homepage', getHomepageContent);
router.get('/:key', getCMSBlock);

// Admin
router.get('/', authenticate, authorize('admin', 'editor'), getAllCMSBlocks);
router.put('/:key', authenticate, authorize('admin', 'editor'), upsertCMSBlock);

export default router;
