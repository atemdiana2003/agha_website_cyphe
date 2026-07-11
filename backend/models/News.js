const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const newsSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['press-release', 'blog', 'media-coverage', 'event']
    },
    excerpt: {
        type: String,
        required: [true, 'Excerpt is required'],
        maxlength: [300, 'Excerpt cannot exceed 300 characters']
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    featuredImage: {
        type: String,
        default: null
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    featured: {
        type: Boolean,
        default: false
    },
    publishedAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

const slugify = (title) =>
    title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

newsSchema.pre('save', async function (next) {
    this.updatedAt = Date.now();

    if (!this.isModified('title')) {
        return next();
    }

    let baseSlug = slugify(this.title);
    if (!baseSlug) {
        baseSlug = 'article';
    }

    let slug = baseSlug;
    let counter = 1;

    while (await mongoose.models.News.findOne({ slug, _id: { $ne: this._id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    this.slug = slug;
    next();
});

module.exports = mongoose.model('News', newsSchema);
