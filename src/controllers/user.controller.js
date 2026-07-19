const asyncHandler = require('../utils/asyncHandler');
const updateCurrentUser = asyncHandler(async (req, res) => { Object.assign(req.user, req.body); await req.user.save(); res.json({ success: true, user: req.user.toJSON() }); });
const updateLocation = asyncHandler(async (req, res) => { req.user.currentLocation = { type: 'Point', coordinates: [req.body.longitude, req.body.latitude], address: req.body.address || '' }; req.user.locationUpdatedAt = new Date(); await req.user.save(); res.json({ success: true, location: req.user.currentLocation, locationUpdatedAt: req.user.locationUpdatedAt }); });
module.exports = { updateCurrentUser, updateLocation };
