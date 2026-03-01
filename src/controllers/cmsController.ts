import { Request, Response, NextFunction } from 'express';
import CMSBlock from '../models/CMSBlock';
import { NotFoundError } from '../utils/errors';

export const getCMSBlock = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const block = await CMSBlock.findOne({ key: req.params.key, isActive: true });
        if (!block) throw new NotFoundError('Content block not found');
        res.json({ success: true, data: block });
    } catch (error) {
        next(error);
    }
};

export const getAllCMSBlocks = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const blocks = await CMSBlock.find().sort({ order: 1 });
        res.json({ success: true, data: blocks });
    } catch (error) {
        next(error);
    }
};

export const upsertCMSBlock = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const block = await CMSBlock.findOneAndUpdate(
            { key: req.params.key },
            { ...req.body, key: req.params.key },
            { new: true, upsert: true, runValidators: true }
        );
        res.json({ success: true, data: block });
    } catch (error) {
        next(error);
    }
};

// Get all blocks for public homepage
export const getHomepageContent = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const blocks = await CMSBlock.find({ isActive: true }).sort({ order: 1 });
        const content: Record<string, any> = {};
        blocks.forEach((block) => {
            content[block.key] = block;
        });
        res.json({ success: true, data: content });
    } catch (error) {
        next(error);
    }
};
