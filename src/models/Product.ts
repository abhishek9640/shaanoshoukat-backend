import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    slug: string;
    description: string;
    shortDescription?: string;
    price: number;
    comparePrice?: number;
    images: string[];
    category: mongoose.Types.ObjectId;
    stock: number;
    sku: string;
    featured: boolean;
    isActive: boolean;
    tags: string[];
    ratings: number;
    numReviews: number;
    weight?: number;
    dimensions?: {
        length: number;
        width: number;
        height: number;
    };
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, lowercase: true },
        description: { type: String, required: true },
        shortDescription: { type: String },
        price: { type: Number, required: true, min: 0 },
        comparePrice: { type: Number, min: 0 },
        images: [{ type: String }],
        category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
        stock: { type: Number, required: true, default: 0, min: 0 },
        sku: { type: String, required: true, unique: true },
        featured: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        tags: [{ type: String }],
        ratings: { type: Number, default: 0, min: 0, max: 5 },
        numReviews: { type: Number, default: 0 },
        weight: { type: Number },
        dimensions: {
            length: { type: Number },
            width: { type: Number },
            height: { type: Number },
        },
    },
    { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, price: 1 });

export default mongoose.model<IProduct>('Product', productSchema);
