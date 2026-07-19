const mongoose = require('mongoose');
const commentSchema = new mongoose.Schema({ author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, content: { type: String, required: true, trim: true, maxlength: 1000 } }, { timestamps: true, versionKey: false });
const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  content: { type: String, required: true, trim: true, maxlength: 3000 }, imageUrl: { type: String, trim: true, default: '' }, media: [{ url: { type: String, required: true }, type: { type: String, enum: ['image', 'video'], required: true } }],
  visibility: { type: String, enum: ['public', 'connections'], default: 'public' }, likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], comments: [commentSchema],
}, { timestamps: true, versionKey: false });
postSchema.index({ createdAt: -1 });
module.exports = mongoose.model('Post', postSchema);
