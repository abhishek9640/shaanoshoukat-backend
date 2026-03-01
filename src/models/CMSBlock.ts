import mongoose, { Document, Schema } from 'mongoose';

export interface ICMSBlock extends Document {
    key: string;
    title: string;
    content: Record<string, any>;
    images: string[];
    isActive: boolean;
    order: number;
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
        ogImage?: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const cmsBlockSchema = new Schema<ICMSBlock>(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            enum: [
                'hero_banner',
                'featured_products',
                'category_highlights',
                'promotional_banner',
                'testimonials',
                'seo_metadata',
            ],
        },
        title: { type: String, required: true },
        content: { type: Schema.Types.Mixed, default: {} },
        images: [{ type: String }],
        isActive: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        seo: {
            metaTitle: { type: String },
            metaDescription: { type: String },
            ogImage: { type: String },
        },
    },
    { timestamps: true }
);

export default mongoose.model<ICMSBlock>('CMSBlock', cmsBlockSchema);
