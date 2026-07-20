const Notification = require('../models/Notification');
const User = require('../models/User');
const notify = (payload) => payload.recipient && (!payload.actor || String(payload.recipient) !== String(payload.actor)) ? Notification.create(payload) : null;
const notifyAllUsers = async (payload) => {
  const { includeActor, ...notification } = payload;
  const filter = notification.actor && !includeActor ? { _id: { $ne: notification.actor } } : {};
  const recipients = await User.find(filter).select('_id').lean();
  if (!recipients.length) return [];
  return Notification.insertMany(recipients.map(({ _id }) => ({ ...notification, recipient: _id })));
};
module.exports = notify;
module.exports.notifyAllUsers = notifyAllUsers;
