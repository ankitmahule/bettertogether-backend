const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const pointSchema = new mongoose.Schema({ type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], validate: [(value) => !value || (value.length === 2 && value[0] >= -180 && value[0] <= 180 && value[1] >= -90 && value[1] <= 90), 'Coordinates must be [longitude, latitude]'] }, address: { type: String, trim: true, maxlength: 300, default: '' } }, { _id: false });
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  role: { type: String, enum: ['resident', 'authority'], default: 'resident', index: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9_]{3,30}$/ },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, select: false },
  avatarUrl: { type: String, trim: true, default: '' }, bio: { type: String, trim: true, maxlength: 500, default: '' },
  interests: { type: [String], default: [], validate: [(values) => values.length <= 12, 'A maximum of 12 interests is allowed'] },
  currentLocation: { type: pointSchema, default: undefined }, locationUpdatedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });
userSchema.pre('save', async function hashPassword() { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12); });
userSchema.methods.comparePassword = function comparePassword(candidatePassword) { return bcrypt.compare(candidatePassword, this.password); };
userSchema.set('toJSON', { transform: (_document, returned) => { returned.id = returned._id.toString(); delete returned._id; delete returned.password; return returned; } });
module.exports = mongoose.model('User', userSchema);
