const mongoose = require('mongoose');
const pointSchema = new mongoose.Schema({ type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true, validate: [(value) => value.length === 2 && value[0] >= -180 && value[0] <= 180 && value[1] >= -90 && value[1] <= 90, 'Coordinates must be [longitude, latitude]'] } }, { _id: false });
const mediaSchema = new mongoose.Schema({ url: { type: String, required: true }, type: { type: String, enum: ['image', 'video'], required: true } }, { _id: false });
const issueSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 160 }, description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  category: { type: String, enum: ['roads', 'waste', 'water', 'safety', 'streetlight', 'environment', 'other'], required: true },
  location: { type: pointSchema, required: true, index: '2dsphere' }, address: { type: String, trim: true, maxlength: 300, default: '' }, media: { type: [mediaSchema], default: [] },
  status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', index: true }, endorsements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  resolution: { note: { type: String, trim: true, maxlength: 2000, default: '' }, resolvedAt: Date, resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } },
}, { timestamps: true, versionKey: false });
issueSchema.index({ location: '2dsphere', status: 1 }); issueSchema.index({ createdAt: -1 });
module.exports = mongoose.model('Issue', issueSchema);
