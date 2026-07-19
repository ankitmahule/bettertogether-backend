const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({ recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, type: { type: String, enum: ['issue_endorsement', 'issue_status', 'meeting_invitation', 'meeting_update', 'connection_request'], required: true }, message: { type: String, required: true, maxlength: 500 }, resourceType: { type: String, enum: ['issue', 'meeting', 'connection'] }, resourceId: mongoose.Schema.Types.ObjectId, readAt: { type: Date, default: null } }, { timestamps: true, versionKey: false });
notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });
module.exports = mongoose.model('Notification', notificationSchema);
