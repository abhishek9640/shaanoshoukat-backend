import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from './config';
import connectDB from './config/db';
import errorHandler from './middleware/errorHandler';

// Route imports
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import categoryRoutes from './routes/categories';
import orderRoutes from './routes/orders';
import reviewRoutes from './routes/reviews';
import couponRoutes from './routes/coupons';
import cmsRoutes from './routes/cms';
import userRoutes from './routes/users';
import uploadRoutes from './routes/upload';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: config.frontendUrl, credentials: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { success: false, error: { message: 'Too many requests, please try again later.' } },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'Shaano Shoukat API is running', env: config.env });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
    await connectDB();
    app.listen(config.port, () => {
        console.log(`🚀 Server running on port ${config.port} in ${config.env} mode`);
    });
};

startServer().catch(console.error);

export default app;
