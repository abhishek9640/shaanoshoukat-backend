import { Request, Response, NextFunction } from 'express';
import Coupon from '../models/Coupon';
import { NotFoundError, ValidationError } from '../utils/errors';

export const validateCoupon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const coupon = await Coupon.findOne({
            code: req.params.code.toUpperCase(),
            isActive: true,
            expiresAt: { $gt: new Date() },
        });

        if (!coupon) throw new NotFoundError('Invalid or expired coupon');
        if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
            throw new ValidationError('Coupon usage limit reached');
        }

        res.json({ success: true, data: coupon });
    } catch (error) {
        next(error);
    }
};

export const getCoupons = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json({ success: true, data: coupons });
    } catch (error) {
        next(error);
    }
};

export const createCoupon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const coupon = await Coupon.create(req.body);
        res.status(201).json({ success: true, data: coupon });
    } catch (error) {
        next(error);
    }
};

export const updateCoupon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!coupon) throw new NotFoundError('Coupon not found');
        res.json({ success: true, data: coupon });
    } catch (error) {
        next(error);
    }
};

export const deleteCoupon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);
        if (!coupon) throw new NotFoundError('Coupon not found');
        res.json({ success: true, message: 'Coupon deleted' });
    } catch (error) {
        next(error);
    }
};
