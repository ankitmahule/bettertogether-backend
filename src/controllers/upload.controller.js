const asyncHandler = require('../utils/asyncHandler');
const uploadMedia = asyncHandler(async (req, res) => { const media = (req.files || []).map((file) => ({ url: `/uploads/${file.filename}`, type: file.mimetype.startsWith('video/') ? 'video' : 'image', mimeType: file.mimetype, size: file.size })); res.status(201).json({ success: true, media }); });
module.exports = { uploadMedia };
