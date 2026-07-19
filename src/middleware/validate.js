const ApiError = require('../utils/ApiError');
module.exports = (schema) => (req, _res, next) => { const parsed = schema.safeParse(req.body); if (!parsed.success) return next(new ApiError(400, 'Validation failed', parsed.error.flatten().fieldErrors)); req.body = parsed.data; next(); };
