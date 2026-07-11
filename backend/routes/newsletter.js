const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Newsletter = require('../models/Newsletter');
const { protect, authorize } = require('../middleware/auth');

// POST /api/newsletter - Subscribe to newsletter (public)
router.post('/', [
    body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Please provide a valid email')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { email } = req.body;

        const existingSubscriber = await Newsletter.findOne({ email });
        if (existingSubscriber) {
            if (existingSubscriber.status === 'unsubscribed') {
                existingSubscriber.status = 'active';
                existingSubscriber.subscribedAt = Date.now();
                existingSubscriber.unsubscribedAt = null;
                await existingSubscriber.save();

                return res.status(200).json({
                    success: true,
                    message: 'Newsletter subscription reactivated successfully',
                    data: existingSubscriber
                });
            }

            return res.status(409).json({
                success: false,
                message: 'Email already subscribed to newsletter'
            });
        }

        const subscription = new Newsletter({ email, status: 'active' });
        await subscription.save();

        res.status(201).json({
            success: true,
            message: 'Newsletter subscription successful',
            data: subscription
        });
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Error subscribing to newsletter',
            error: error.message
        });
    }
});

// POST /api/newsletter/unsubscribe - Unsubscribe by email (public)
router.post('/unsubscribe', [
    body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Please provide a valid email')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const subscription = await Newsletter.findOne({ email: req.body.email });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Email not found in our subscriber list'
            });
        }

        if (subscription.status === 'unsubscribed') {
            return res.status(200).json({
                success: true,
                message: 'Already unsubscribed'
            });
        }

        subscription.status = 'unsubscribed';
        subscription.unsubscribedAt = Date.now();
        await subscription.save();

        res.status(200).json({
            success: true,
            message: 'Unsubscribed successfully'
        });
    } catch (error) {
        console.error('Error unsubscribing:', error);
        res.status(500).json({
            success: false,
            message: 'Error unsubscribing',
            error: error.message
        });
    }
});

// GET /api/newsletter - Get all subscribers (admin)
router.get('/', protect, authorize('admin', 'editor'), async (req, res) => {
    try {
        const { status, limit = 20, page = 1 } = req.query;
        const query = {};
        if (status) query.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const subscribers = await Newsletter.find(query)
            .sort({ subscribedAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Newsletter.countDocuments(query);

        res.status(200).json({
            success: true,
            count: subscribers.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: subscribers
        });
    } catch (error) {
        console.error('Error fetching subscribers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching subscribers',
            error: error.message
        });
    }
});

// DELETE /api/newsletter/:id - Unsubscribe by ID (admin)
router.delete('/:id', protect, authorize('admin', 'editor'), async (req, res) => {
    try {
        const subscription = await Newsletter.findById(req.params.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        subscription.status = 'unsubscribed';
        subscription.unsubscribedAt = Date.now();
        await subscription.save();

        res.status(200).json({
            success: true,
            message: 'Unsubscribed successfully',
            data: subscription
        });
    } catch (error) {
        console.error('Error unsubscribing:', error);
        res.status(500).json({
            success: false,
            message: 'Error unsubscribing',
            error: error.message
        });
    }
});

module.exports = router;
