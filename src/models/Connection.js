const mongoose = require('mongoose');
const connectionSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
}, { timestamps: true, versionKey: false });
connectionSchema.index({ requester: 1, recipient: 1 }, { unique: true });
connectionSchema.pre('validate', function preventSelfConnection() {
  if (this.requester.equals(this.recipient)) throw new Error('You cannot connect with yourself');
});
module.exports = mongoose.model('Connection', connectionSchema);
