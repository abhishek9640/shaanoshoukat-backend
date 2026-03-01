import dotenv from 'dotenv';
dotenv.config();

const config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/shaano-shoukat',
    jwt: {
        secret: process.env.JWT_SECRET || 'fallback-secret',
        expire: process.env.JWT_EXPIRE || '15m',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret',
        refreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',
    },
    razorpay: {
        keyId: process.env.RAZORPAY_KEY_ID || '',
        keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    },
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        bucketName: process.env.AWS_BUCKET_NAME || '',
        region: process.env.AWS_REGION || 'ap-south-1',
    },
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};

export default config;
