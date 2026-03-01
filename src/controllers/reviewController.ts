import { Request, Response, NextFunction } from 'express';
import Review from '../models/Review';
import Product from '../models/Product';
import { NotFoundError, ValidationError } from '../utils/errors';

export const getProductReviews = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const reviews = await Review.find({ product: req.params.productId, isApproved: true })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: reviews });
    } catch (error) {
        next(error);
    }
};

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { productId, rating, title, comment } = req.body;

        const product = await Product.findById(productId);
        if (!product) throw new NotFoundError('Product not found');

        const existingReview = await Review.findOne({ user: req.user._id, product: productId });
        if (existingReview) throw new ValidationError('You have already reviewed this product');

        const review = await Review.create({
            user: req.user._id,
            product: productId,
            rating,
            title,
            comment,
        });

        // Update product ratings
        const reviews = await Review.find({ product: productId, isApproved: true });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await Product.findByIdAndUpdate(productId, {
            ratings: Math.round(avgRating * 10) / 10,
            numReviews: reviews.length,
        });

        res.status(201).json({ success: true, data: review });
    } catch (error) {
        next(error);
    }
};

export const approveReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const review = await Review.findByIdAndUpdate(
            req.params.id,
            { isApproved: true },
            { new: true }
        );
        if (!review) throw new NotFoundError('Review not found');

        // Recalculate ratings
        const reviews = await Review.find({ product: review.product, isApproved: true });
        const avgRating = reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;
        await Product.findByIdAndUpdate(review.product, {
            ratings: Math.round(avgRating * 10) / 10,
            numReviews: reviews.length,
        });

        res.json({ success: true, data: review });
    } catch (error) {
        next(error);
    }
};

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) throw new NotFoundError('Review not found');
        res.json({ success: true, message: 'Review deleted' });
    } catch (error) {
        next(error);
    }
};
