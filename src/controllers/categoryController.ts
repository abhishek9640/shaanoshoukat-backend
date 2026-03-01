import { Request, Response, NextFunction } from 'express';
import Category from '../models/Category';
import { NotFoundError } from '../utils/errors';
import slugify from 'slugify';

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const categories = await Category.find({ isActive: true })
            .populate('parent', 'name slug')
            .sort({ order: 1 });
        res.json({ success: true, data: categories });
    } catch (error) {
        next(error);
    }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const category = await Category.findOne({ slug: req.params.slug, isActive: true });
        if (!category) throw new NotFoundError('Category not found');
        res.json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const slug = slugify(req.body.name, { lower: true, strict: true });
        const category = await Category.create({ ...req.body, slug });
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (req.body.name) {
            req.body.slug = slugify(req.body.name, { lower: true, strict: true });
        }
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!category) throw new NotFoundError('Category not found');
        res.json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) throw new NotFoundError('Category not found');
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        next(error);
    }
};
