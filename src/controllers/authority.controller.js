const Authority = require('../models/Authority');
const asyncHandler = require('../utils/asyncHandler');

const listAuthorities = asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (req.query.designation) filter.designation = req.query.designation;
  for (const field of ['state', 'district', 'city', 'area', 'pincode']) {
    if (req.query[field]) filter[`region.${field}`] = new RegExp(`^${req.query[field].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }
  const authorities = await Authority.find(filter).sort({ designation: 1, createdAt: 1 }).populate('user', 'name username avatarUrl email');
  res.json({ success: true, authorities });
});

module.exports = { listAuthorities };
