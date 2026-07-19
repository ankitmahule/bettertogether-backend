const path = require('path'); const crypto = require('crypto'); const multer = require('multer'); const ApiError = require('../utils/ApiError');
const storage = multer.diskStorage({ destination: path.join(process.cwd(), 'uploads'), filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`) });
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024, files: 5 }, fileFilter: (_req, file, cb) => file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/') ? cb(null, true) : cb(new ApiError(400, 'Only image and video uploads are allowed')) });
module.exports = upload;
