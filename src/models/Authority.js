const mongoose = require('mongoose');

const regionSchema = new mongoose.Schema({
  state: { type: String, required: true, trim: true, maxlength: 100 },
  district: { type: String, trim: true, maxlength: 100, default: '' },
  city: { type: String, trim: true, maxlength: 100, default: '' },
  area: { type: String, trim: true, maxlength: 100, default: '' },
  pincode: { type: String, trim: true, maxlength: 12, default: '' },
}, { _id: false });

const authoritySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  designation: { type: String, enum: ['MLA', 'Municipal Corporation', 'Collector', 'Local Head', 'Area Head'], required: true, index: true },
  department: { type: String, trim: true, maxlength: 120, default: '' },
  region: { type: regionSchema, required: true },
  contactEmail: { type: String, required: true, lowercase: true, trim: true },
  contactPhone: { type: String, trim: true, maxlength: 25, default: '' },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true, versionKey: false });

authoritySchema.index({ designation: 1, 'region.state': 1, 'region.district': 1, 'region.city': 1, 'region.area': 1 });
module.exports = mongoose.model('Authority', authoritySchema);
