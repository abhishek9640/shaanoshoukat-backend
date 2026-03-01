import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';

const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                message: err.message,
                ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
            },
        });
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: { message: 'Validation failed', details: err.message },
        });
    }

    // Mongoose duplicate key error
    if ((err as any).code === 11000) {
        return res.status(409).json({
            success: false,
            error: { message: 'Duplicate field value' },
        });
    }

    // Mongoose cast error
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            error: { message: 'Invalid ID format' },
        });
    }

    console.error('Unhandled Error:', err);
    res.status(500).json({
        success: false,
        error: {
            message: 'Internal server error',
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    });
};

export default errorHandler;
