const mongoose = require('mongoose');
const invitationSchema = new mongoose.Schema({ meeting: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting', required: true }, invitee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, inviter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, status: { type: String, enum: ['pending', 'accepted', 'declined', 'maybe'], default: 'pending' } }, { timestamps: true, versionKey: false });
invitationSchema.index({ meeting: 1, invitee: 1 }, { unique: true });
module.exports = mongoose.model('MeetingInvitation', invitationSchema);
