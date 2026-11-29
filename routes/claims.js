const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');
const { asyncHandler, httpError } = require('../middleware/error');

// POST /api/claims - submit a claim on an item
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const message = String(req.body.message || '').trim();
    if (message.length < 10 || message.length > 500) {
      throw httpError(400, 'Explain why this item is yours (10 to 500 characters).');
    }
    const item = await Item.findById(req.body.itemId);
    if (!item) throw httpError(404, 'Item not found.');
    if (item.owner.equals(req.user._id)) throw httpError(400, 'You cannot claim your own listing.');
    if (item.status !== 'open') throw httpError(400, 'This item has already been claimed.');
    const claim = await Claim.create({ item: item._id, claimant: req.user._id, message });
    res.status(201).json({ claim });
  })
);

// GET /api/claims/mine - claims I made. The listing owner's email is revealed only once approved.
router.get(
  '/mine',
  protect,
  asyncHandler(async (req, res) => {
    const claims = await Claim.find({ claimant: req.user._id })
      .sort({ createdAt: -1 })
      .populate({ path: 'item', select: 'title type status owner', populate: { path: 'owner', select: 'name email' } })
      .lean();
    for (const c of claims) {
      if (c.item && c.item.owner && c.status !== 'approved') delete c.item.owner.email;
    }
    res.json({ claims });
  })
);

// GET /api/claims/received - claims on items I posted
router.get(
  '/received',
  protect,
  asyncHandler(async (req, res) => {
    const ids = (await Item.find({ owner: req.user._id }).select('_id')).map((i) => i._id);
    const claims = await Claim.find({ item: { $in: ids } })
      .sort({ createdAt: -1 })
      .populate('item', 'title type status')
      .populate('claimant', 'name email');
    res.json({ claims });
  })
);

// GET /api/claims/all - admin: every claim
router.get(
  '/all',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const claims = await Claim.find().sort({ createdAt: -1 }).populate('item', 'title type status').populate('claimant', 'name email');
    res.json({ claims });
  })
);

// PATCH /api/claims/:id/status - approve or reject (listing owner or admin)
router.patch(
  '/:id/status',
  protect,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) throw httpError(400, 'Status must be "approved" or "rejected".');
    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim || !claim.item) throw httpError(404, 'Claim not found.');
    const item = claim.item;
    if (req.user.role !== 'admin' && !item.owner.equals(req.user._id)) {
      throw httpError(403, 'Only the listing owner or an admin can review claims.');
    }
    if (claim.status !== 'pending') throw httpError(400, 'This claim has already been reviewed.');
    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'claimed';
      await item.save();
      await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
    }
    res.json({ claim });
  })
);

// DELETE /api/claims/:id - withdraw my own pending claim
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const claim = await Claim.findById(req.params.id);
    if (!claim) throw httpError(404, 'Claim not found.');
    if (!claim.claimant.equals(req.user._id)) throw httpError(403, 'You can only withdraw your own claims.');
    if (claim.status !== 'pending') throw httpError(400, 'Only pending claims can be withdrawn.');
    await claim.deleteOne();
    res.json({ message: 'Claim withdrawn.' });
  })
);

module.exports = router;
