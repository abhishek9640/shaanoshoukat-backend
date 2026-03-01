import { Request, Response, NextFunction } from 'express';
import Order from '../models/Order';
import Product from '../models/Product';
import { NotFoundError, ValidationError } from '../utils/errors';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import config from '../config';

// Initialize Razorpay (will be functional when keys are set)
let razorpay: any;
try {
    if (config.razorpay.keyId && config.razorpay.keySecret) {
        razorpay = new Razorpay({
            key_id: config.razorpay.keyId,
            key_secret: config.razorpay.keySecret,
        });
    }
} catch (e) {
    console.warn('Razorpay not configured — payment features disabled');
}

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { items, shippingAddress } = req.body;

        if (!items || items.length === 0) {
            throw new ValidationError('No order items');
        }

        // Calculate prices from DB (prevent price manipulation)
        let itemsPrice = 0;
        const orderItems = [];
        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) throw new NotFoundError(`Product ${item.product} not found`);
            if (product.stock < item.quantity) {
                throw new ValidationError(`Insufficient stock for ${product.name}`);
            }
            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.images[0] || '',
                price: product.price,
                quantity: item.quantity,
            });
            itemsPrice += product.price * item.quantity;
        }

        const shippingPrice = itemsPrice > 999 ? 0 : 99;
        const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100; // 18% GST
        const totalPrice = itemsPrice + shippingPrice + taxPrice;

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            paymentMethod: 'razorpay',
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice,
        });

        // Create Razorpay order if configured
        let razorpayOrder = null;
        if (razorpay) {
            razorpayOrder = await razorpay.orders.create({
                amount: Math.round(totalPrice * 100), // paise
                currency: 'INR',
                receipt: order._id.toString(),
            });
        }

        res.status(201).json({
            success: true,
            data: { order, razorpayOrder },
        });
    } catch (error) {
        next(error);
    }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

        if (razorpay && config.razorpay.keySecret) {
            const expectedSignature = crypto
                .createHmac('sha256', config.razorpay.keySecret)
                .update(`${razorpayOrderId}|${razorpayPaymentId}`)
                .digest('hex');

            if (expectedSignature !== razorpaySignature) {
                throw new ValidationError('Payment verification failed');
            }
        }

        const order = await Order.findById(orderId);
        if (!order) throw new NotFoundError('Order not found');

        order.isPaid = true;
        order.paidAt = new Date();
        order.status = 'confirmed';
        order.paymentResult = {
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            status: 'paid',
        };
        await order.save();

        // Reduce stock
        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity },
            });
        }

        res.json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (error) {
        next(error);
    }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');
        if (!order) throw new NotFoundError('Order not found');

        // Customers can only see their own orders
        if (req.user.role === 'customer' && order.user._id.toString() !== req.user._id.toString()) {
            throw new NotFoundError('Order not found');
        }

        res.json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// Admin routes
export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const filter: any = {};
        if (req.query.status) filter.status = req.query.status;

        const [orders, total] = await Promise.all([
            Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
            Order.countDocuments(filter),
        ]);

        res.json({
            success: true,
            data: orders,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        next(error);
    }
};

export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { status, trackingNumber } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) throw new NotFoundError('Order not found');

        order.status = status;
        if (trackingNumber) order.trackingNumber = trackingNumber;
        if (status === 'delivered') order.deliveredAt = new Date();

        await order.save();
        res.json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};
