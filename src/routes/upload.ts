import { Router } from 'express';
import multer from 'multer';
import { authenticate, authorize } from '../middleware/auth';
import { uploadToS3 } from '../utils/s3';

const router = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
});

router.post('/upload', authenticate, authorize('admin', 'editor'), upload.single('image'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload an image' });
        }

        const imageUrl = await uploadToS3(req.file, 'products');

        res.status(200).json({
            success: true,
            data: imageUrl,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
