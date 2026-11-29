const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { asyncHandler, httpError } = require('../middleware/error');

const { CATEGORIES } = Item;
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const canEdit = (item, user) => user.role === 'admin' || item.owner.equals(user._id);

// Validates and cleans the fields of a listing. Throws a 400 with a clear message if invalid.
function cleanFields(b) {
  const f = {
    type: String(b.type || ''),
    title: String(b.title || '').trim(),
    category: String(b.category || ''),
    description: String(b.description || '').trim(),
    location: String(b.location || '').trim(),
    date: new Date(b.date),
  };
  if (!['lost', 'found'].includes(f.type)) throw httpError(400, 'Type must be "lost" or "found".');
  if (f.title.length < 3 || f.title.length > 80) throw httpError(400, 'Item name must be 3 to 80 characters.');
  if (!CATEGORIES.includes(f.category)) throw httpError(400, 'Choose a valid category.');
  if (f.description.length < 10 || f.description.length > 1000) throw httpError(400, 'Description must be 10 to 1000 characters.');
  if (!f.location || f.location.length > 100) throw httpError(400, 'Location is required (max 100 characters).');
  if (isNaN(f.date) || f.date > new Date(Date.now() + 24 * 60 * 60 * 1000)) {
    throw httpError(400, 'Enter a valid date that is not in the future.');
  }
  return f;
}

// GET /api/items - search, filter and sort (public)
// Query: q, type, category, location, status, sort (recent | newest | oldest), limit
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, type, category, location, status, sort } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const filter = {};
    if (['lost', 'found'].includes(type)) filter.type = type;
    if (CATEGORIES.includes(category)) filter.category = category;
    if (['open', 'claimed'].includes(status)) filter.status = status;
    if (location) filter.location = new RegExp(escapeRegex(location), 'i');
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
    }
    // Custom feature: sort by the date the item was lost/found, or by when it was posted.
    const order = sort === 'newest' ? { date: -1 } : sort === 'oldest' ? { date: 1 } : { createdAt: -1 };
    const items = await Item.find(filter).sort(order).limit(limit).populate('owner', 'name');
    res.json({ items });
  })
);

// GET /api/items/mine - the logged-in user's own listings
router.get(
  '/mine',
  protect,
  asyncHandler(async (req, res) => {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate('owner', 'name');
    res.json({ items });
  })
);

// GET /api/items/duplicates?title=&category= - custom feature: duplicate / possible-match alert
router.get(
  '/duplicates',
  asyncHandler(async (req, res) => {
    const words = String(req.query.title || '').toLowerCase().split(/\W+/).filter((w) => w.length > 2).slice(0, 5);
    if (!words.length) return res.json({ matches: [] });
    const filter = { status: 'open', $or: words.map((w) => ({ title: new RegExp(escapeRegex(w), 'i') })) };
    if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
    const matches = await Item.find(filter).sort({ createdAt: -1 }).limit(5).select('title type location date category');
    res.json({ matches });
  })
);

// GET /api/items/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id).populate('owner', 'name');
    if (!item) throw httpError(404, 'Item not found.');
    res.json({ item });
  })
);

// GET /api/items/:id/image
router.get(
  '/:id/image',
  asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id).select('+image');
    if (!item || !item.image || !item.image.data) throw httpError(404, 'This item has no image.');
    res.set('Content-Type', item.image.contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(item.image.data);
  })
);

// POST /api/items - create a lost/found report (multipart/form-data with optional "image", or JSON)
router.post(
  '/',
  protect,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    const fields = cleanFields(req.body);
    const item = await Item.create({
      ...fields,
      owner: req.user._id,
      hasImage: Boolean(req.file),
      image: req.file ? { data: req.file.buffer, contentType: req.file.mimetype } : undefined,
    });
    res.status(201).json({ item: await item.populate('owner', 'name') });
  })
);

// PUT /api/items/:id - owner or admin. Send any fields to change, plus optional "status".
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id);
    if (!item) throw httpError(404, 'Item not found.');
    if (!canEdit(item, req.user)) throw httpError(403, 'You can only edit your own listings.');
    const current = item.toObject();
    const merged = {
      type: current.type, title: current.title, category: current.category,
      description: current.description, location: current.location, date: current.date,
      ...req.body,
    };
    Object.assign(item, cleanFields(merged));
    if (req.body.status !== undefined) {
      if (!['open', 'claimed'].includes(req.body.status)) throw httpError(400, 'Status must be "open" or "claimed".');
      item.status = req.body.status;
    }
    await item.save();
    res.json({ item: await item.populate('owner', 'name') });
  })
);

// DELETE /api/items/:id - owner or admin; also removes the item's claims and comments
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id);
    if (!item) throw httpError(404, 'Item not found.');
    if (!canEdit(item, req.user)) throw httpError(403, 'You can only delete your own listings.');
    await Promise.all([Claim.deleteMany({ item: item._id }), Comment.deleteMany({ item: item._id }), item.deleteOne()]);
    res.json({ message: 'Listing deleted.' });
  })
);

module.exports = router;
