const router = require('express').Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');

router.use(protect, adminOnly);

// GET /api/admin/stats - basic statistics for the admin dashboard
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const [users, itemGroups, claimGroups, categoryGroups] = await Promise.all([
      User.countDocuments(),
      Item.aggregate([{ $group: { _id: { type: '$type', status: '$status' }, n: { $sum: 1 } } }]),
      Claim.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
      Item.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    ]);
    const items = { total: 0, lost: 0, found: 0, open: 0, claimed: 0 };
    for (const g of itemGroups) {
      items.total += g.n;
      items[g._id.type] += g.n;
      items[g._id.status] += g.n;
    }
    const claims = { total: 0, pending: 0, approved: 0, rejected: 0 };
    for (const g of claimGroups) {
      claims.total += g.n;
      claims[g._id] = g.n;
    }
    res.json({ users, items, claims, categories: categoryGroups.map((c) => ({ name: c._id, count: c.n })) });
  })
);

// GET /api/admin/users
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  })
);

module.exports = router;
