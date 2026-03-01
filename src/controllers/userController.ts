import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Product from '../models/Product';
import { NotFoundError } from '../utils/errors';

// Wishlist
export const getWishlist = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await User.findById(req.user._id).populate('wishlist');
        res.json({ success: true, data: user?.wishlist || [] });
    } catch (error) {
        next(error);
    }
};

export const addToWishlist = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await Product.findById(req.params.productId);
        if (!product) throw new NotFoundError('Product not found');

        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { wishlist: req.params.productId },
        });

        res.json({ success: true, message: 'Added to wishlist' });
    } catch (error) {
        next(error);
    }
};

export const removeFromWishlist = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { wishlist: req.params.productId },
        });
        res.json({ success: true, message: 'Removed from wishlist' });
    } catch (error) {
        next(error);
    }
};

// User management (admin)
export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
            User.countDocuments(),
        ]);

        res.json({
            success: true,
            data: users,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        next(error);
    }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role: req.body.role },
            { new: true, runValidators: true }
        );
        if (!user) throw new NotFoundError('User not found');
        res.json({ success: true, data: user });
    } catch (error) {
        next(error);
    }
};

// Dashboard stats (admin)
export const getDashboardStats = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const Order = (await import('../models/Order')).default;

        const [totalUsers, totalProducts, totalOrders, recentOrders, revenue] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
            Order.aggregate([
                { $match: { isPaid: true } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
        ]);

        // Low stock products
        const lowStockProducts = await Product.find({ stock: { $lte: 10 } })
            .sort({ stock: 1 })
            .limit(10);

        res.json({
            success: true,
            data: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue: revenue[0]?.total || 0,
                recentOrders,
                lowStockProducts,
            },
        });
    } catch (error) {
        next(error);
    }
};
