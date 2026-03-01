import { Request, Response, NextFunction } from 'express';
import Product from '../models/Product';
import { NotFoundError } from '../utils/errors';
import slugify from 'slugify';

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;
        const skip = (page - 1) * limit;

        const filter: any = { isActive: true };

        // Category filter
        if (req.query.category) filter.category = req.query.category;

        // Price range
        if (req.query.minPrice || req.query.maxPrice) {
            filter.price = {};
            if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
        }

        // Search
        if (req.query.search) {
            filter.$text = { $search: req.query.search as string };
        }

        // Featured
        if (req.query.featured === 'true') filter.featured = true;

        // Sort
        let sort: any = { createdAt: -1 };
        if (req.query.sort === 'price_asc') sort = { price: 1 };
        else if (req.query.sort === 'price_desc') sort = { price: -1 };
        else if (req.query.sort === 'rating') sort = { ratings: -1 };
        else if (req.query.sort === 'name') sort = { name: 1 };

        const [products, total] = await Promise.all([
            Product.find(filter).populate('category', 'name slug').sort(sort).skip(skip).limit(limit),
            Product.countDocuments(filter),
        ]);

        res.json({
            success: true,
            data: products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate(
            'category',
            'name slug'
        );
        if (!product) throw new NotFoundError('Product not found');
        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const slug = slugify(req.body.name, { lower: true, strict: true });
        const product = await Product.create({ ...req.body, slug });
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (req.body.name) {
            req.body.slug = slugify(req.body.name, { lower: true, strict: true });
        }
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!product) throw new NotFoundError('Product not found');
        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) throw new NotFoundError('Product not found');
        res.json({ success: true, message: 'Product deleted' });
    } catch (error) {
        next(error);
    }
};

// Admin: get all products including inactive
export const getAdminProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const [products, total] = await Promise.all([
            Product.find().populate('category', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
            Product.countDocuments(),
        ]);

        res.json({
            success: true,
            data: products,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        next(error);
    }
};
