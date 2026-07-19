const mongoose = require('mongoose');
const pointSchema = new mongoose.Schema({ type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } }, { _id: false });
const meetingSchema = new mongoose.Schema({ creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, title: { type: String, required: true, trim: true, maxlength: 160 }, description: { type: String, trim: true, maxlength: 3000, default: '' }, startsAt: { type: Date, required: true, index: true }, endsAt: { type: Date, required: true }, location: { type: pointSchema, required: true, index: '2dsphere' }, address: { type: String, trim: true, maxlength: 300, default: '' }, capacity: { type: Number, min: 1, max: 10000, default: 50 }, status: { type: String, enum: ['scheduled', 'cancelled', 'completed'], default: 'scheduled' } }, { timestamps: true, versionKey: false });
meetingSchema.pre('validate', function checkTimes() {
  if (this.endsAt <= this.startsAt) throw new Error('Meeting end time must be after start time');
});
module.exports = mongoose.model('Meeting', meetingSchema);
