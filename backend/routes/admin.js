const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const Newsletter = require('../models/Newsletter');
const News = require('../models/News');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'editor'));

// GET /api/admin/dashboard - Dashboard statistics
router.get('/dashboard', async (req, res) => {
    try {
        const [
            pendingContacts,
            activeSubscribers,
            publishedArticles,
            draftArticles,
            activeUsers,
            recentContacts,
            recentNews
        ] = await Promise.all([
            Contact.countDocuments({ status: 'pending' }),
            Newsletter.countDocuments({ status: 'active' }),
            News.countDocuments({ status: 'published' }),
            News.countDocuments({ status: 'draft' }),
            User.countDocuments({ isActive: true }),
            Contact.find().sort({ createdAt: -1 }).limit(5),
            News.find({ status: 'published' })
                .sort({ publishedAt: -1 })
                .limit(5)
                .populate('author', 'name')
        ]);

        res.status(200).json({
            success: true,
            data: {
                statistics: {
                    pendingContacts,
                    activeSubscribers,
                    publishedArticles,
                    draftArticles,
                    activeUsers
                },
                recentContacts,
                recentNews
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data',
            error: error.message
        });
    }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

// PUT /api/admin/users/:id
router.put('/users/:id', authorize('admin'), async (req, res) => {
    try {
        const { name, role, isActive, bio } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, role, isActive, bio },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', authorize('admin'), async (req, res) => {
    try {
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
});

// GET /api/admin/contacts
router.get('/contacts', async (req, res) => {
    try {
        const { status, limit = 20, page = 1 } = req.query;
        const query = {};
        if (status) query.status = status;

        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const skip = (pageNum - 1) * limitNum;

        const contacts = await Contact.find(query)
            .sort({ createdAt: -1 })
            .limit(limitNum)
            .skip(skip);

        const total = await Contact.countDocuments(query);

        res.status(200).json({
            success: true,
            count: contacts.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: contacts
        });
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching contacts',
            error: error.message
        });
    }
});

// GET /api/admin/newsletter
router.get('/newsletter', async (req, res) => {
    try {
        const { status, limit = 20, page = 1 } = req.query;
        const query = {};
        if (status) query.status = status;

        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const skip = (pageNum - 1) * limitNum;

        const subscribers = await Newsletter.find(query)
            .sort({ subscribedAt: -1 })
            .limit(limitNum)
            .skip(skip);

        const total = await Newsletter.countDocuments(query);

        res.status(200).json({
            success: true,
            count: subscribers.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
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

module.exports = router;
