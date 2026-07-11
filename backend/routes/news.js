const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const News = require('../models/News');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/news - Get all news articles (public)
router.get('/', async (req, res) => {
    try {
        const { category, featured, status, limit = 10, page = 1 } = req.query;

        const query = {};
        if (category) query.category = category;
        if (featured) query.featured = featured === 'true';
        if (status) query.status = status;
        else query.status = 'published';

        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const skip = (pageNum - 1) * limitNum;

        const news = await News.find(query)
            .populate('author', 'name avatar')
            .sort({ publishedAt: -1, createdAt: -1 })
            .limit(limitNum)
            .skip(skip);

        const total = await News.countDocuments(query);

        res.status(200).json({
            success: true,
            count: news.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: news
        });
    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news',
            error: error.message
        });
    }
});

// GET /api/news/admin/all - Get all articles including drafts (admin)
router.get('/admin/all', protect, authorize('admin', 'editor'), async (req, res) => {
    try {
        const { category, status, limit = 20, page = 1 } = req.query;
        const query = {};
        if (category) query.category = category;
        if (status) query.status = status;

        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const skip = (pageNum - 1) * limitNum;

        const news = await News.find(query)
            .populate('author', 'name avatar email')
            .sort({ createdAt: -1 })
            .limit(limitNum)
            .skip(skip);

        const total = await News.countDocuments(query);

        res.status(200).json({
            success: true,
            count: news.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: news
        });
    } catch (error) {
        console.error('Error fetching admin news:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news',
            error: error.message
        });
    }
});

// GET /api/news/id/:id - Get single article by ID (admin)
router.get('/id/:id', protect, authorize('admin', 'editor'), async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid article ID'
            });
        }

        const news = await News.findById(req.params.id)
            .populate('author', 'name avatar email bio');

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        res.status(200).json({
            success: true,
            data: news
        });
    } catch (error) {
        console.error('Error fetching news article:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news article',
            error: error.message
        });
    }
});

// GET /api/news/:slug - Get single article by slug (public)
router.get('/:slug', async (req, res) => {
    try {
        const news = await News.findOne({ slug: req.params.slug, status: 'published' })
            .populate('author', 'name avatar bio');

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        res.status(200).json({
            success: true,
            data: news
        });
    } catch (error) {
        console.error('Error fetching news article:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news article',
            error: error.message
        });
    }
});

// POST /api/news - Create news article (admin/editor)
router.post('/', protect, authorize('admin', 'editor'), [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
    body('category').trim().notEmpty().withMessage('Category is required').isIn(['press-release', 'blog', 'media-coverage', 'event']).withMessage('Invalid category'),
    body('excerpt').trim().notEmpty().withMessage('Excerpt is required').isLength({ max: 300 }).withMessage('Excerpt cannot exceed 300 characters'),
    body('content').trim().notEmpty().withMessage('Content is required')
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

        const { title, category, excerpt, content, featuredImage, featured, status } = req.body;

        const news = new News({
            title,
            category,
            excerpt,
            content,
            featuredImage: featuredImage || null,
            author: req.user._id,
            featured: featured || false,
            status: status || 'draft'
        });

        if (news.status === 'published') {
            news.publishedAt = Date.now();
        }

        await news.save();
        await news.populate('author', 'name avatar');

        res.status(201).json({
            success: true,
            message: 'News article created successfully',
            data: news
        });
    } catch (error) {
        console.error('Error creating news article:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating news article',
            error: error.message
        });
    }
});

// POST /api/news/upload - Upload featured image (admin/editor)
router.post('/upload', protect, authorize('admin', 'editor'), upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'No image file provided'
        });
    }

    res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
            filename: req.file.filename,
            url: `/uploads/${req.file.filename}`
        }
    });
});

// PUT /api/news/:id - Update news article (admin/editor)
router.put('/:id', protect, authorize('admin', 'editor'), async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid article ID'
            });
        }

        const { title, category, excerpt, content, featuredImage, featured, status } = req.body;

        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        if (title !== undefined) news.title = title;
        if (category !== undefined) news.category = category;
        if (excerpt !== undefined) news.excerpt = excerpt;
        if (content !== undefined) news.content = content;
        if (featuredImage !== undefined) news.featuredImage = featuredImage;
        if (featured !== undefined) news.featured = featured;
        if (status !== undefined) {
            news.status = status;
            if (status === 'published' && !news.publishedAt) {
                news.publishedAt = Date.now();
            }
        }

        await news.save();
        await news.populate('author', 'name avatar');

        res.status(200).json({
            success: true,
            message: 'News article updated successfully',
            data: news
        });
    } catch (error) {
        console.error('Error updating news article:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating news article',
            error: error.message
        });
    }
});

// DELETE /api/news/:id - Delete news article (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid article ID'
            });
        }

        const news = await News.findByIdAndDelete(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'News article deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting news article:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting news article',
            error: error.message
        });
    }
});

module.exports = router;
