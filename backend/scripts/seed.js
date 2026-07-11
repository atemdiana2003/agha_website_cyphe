require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const News = require('../models/News');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agha');
        console.log('Connected to MongoDB');

        const adminEmail = process.env.ADMIN_EMAIL || 'admin@agha.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const adminName = process.env.ADMIN_NAME || 'AGHA Admin';

        let admin = await User.findOne({ email: adminEmail });

        if (!admin) {
            admin = new User({
                name: adminName,
                email: adminEmail,
                password: adminPassword,
                role: 'admin'
            });
            await admin.save();
            console.log(`Admin user created: ${adminEmail}`);
        } else {
            console.log(`Admin user already exists: ${adminEmail}`);
        }

        const articleCount = await News.countDocuments();
        if (articleCount === 0) {
            const sampleArticles = [
                {
                    title: 'AGHA Launches Civil Master Platform',
                    category: 'press-release',
                    excerpt: 'AGHA announces the launch of Civil Master, a comprehensive civil management platform transforming community operations.',
                    content: '<p>AGHA is proud to announce the official launch of Civil Master, our flagship civil management platform designed to streamline municipal operations and enhance citizen engagement.</p><p>The platform provides unified tools for permit management, citizen notifications, and resource allocation — empowering communities to operate more efficiently.</p>',
                    author: admin._id,
                    status: 'published',
                    featured: true,
                    publishedAt: new Date('2025-11-15')
                },
                {
                    title: 'TalkTrade: Revolutionizing Business Communication',
                    category: 'blog',
                    excerpt: 'Discover how TalkTrade is connecting businesses and enabling seamless communication and trading.',
                    content: '<p>TalkTrade represents a new era in business communication. Our platform brings together messaging, trading, and collaboration tools in one secure environment.</p><p>Early adopters report a 150% increase in business growth after joining the platform.</p>',
                    author: admin._id,
                    status: 'published',
                    featured: true,
                    publishedAt: new Date('2025-12-01')
                },
                {
                    title: 'AGHA Expands Digital Transformation Services',
                    category: 'media-coverage',
                    excerpt: 'Leading technology publication features AGHA\'s growing impact on community digital transformation.',
                    content: '<p>AGHA has been featured in Tech Innovation Weekly for its work helping municipalities and businesses embrace digital transformation.</p><p>Our team continues to expand services across software development, mobile apps, and UI/UX design.</p>',
                    author: admin._id,
                    status: 'published',
                    featured: false,
                    publishedAt: new Date('2026-01-10')
                },
                {
                    title: 'AGHA Hosts Community Innovation Summit 2026',
                    category: 'event',
                    excerpt: 'Join us for our annual summit bringing together innovators, partners, and community leaders.',
                    content: '<p>AGHA invites you to the Community Innovation Summit 2026, where we will showcase new products, share success stories, and explore the future of community technology.</p><p>Registration opens soon — stay tuned for details.</p>',
                    author: admin._id,
                    status: 'published',
                    featured: false,
                    publishedAt: new Date('2026-02-20')
                }
            ];

            for (const article of sampleArticles) {
                const news = new News(article);
                await news.save();
            }

            console.log(`Seeded ${sampleArticles.length} sample news articles`);
        } else {
            console.log(`Database already has ${articleCount} articles — skipping news seed`);
        }

        console.log('\nSeed completed successfully');
        console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seed();
