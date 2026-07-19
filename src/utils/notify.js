const Notification = require('../models/Notification');
const notify = (payload) => payload.recipient && (!payload.actor || String(payload.recipient) !== String(payload.actor)) ? Notification.create(payload) : null;
module.exports = notify;
