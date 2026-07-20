const mongoose = require('mongoose');
const env = require('./env');
require('../models/User');
require('../models/Session');
require('../models/Connection');
require('../models/Post');
require('../models/Issue');
require('../models/Meeting');
require('../models/MeetingInvitation');
require('../models/Notification');
require('../models/Authority');
async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).init()));
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
module.exports = connectDatabase;
