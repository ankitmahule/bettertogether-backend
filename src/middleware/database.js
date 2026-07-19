const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const databaseReady = (_req, _res, next) => mongoose.connection.readyState === 1 ? next() : next(new ApiError(503, 'Database is unavailable. Please try again shortly.'));
module.exports = databaseReady;
