const router = require('express').Router();
const Item = require('../models/Item');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');
const { asyncHandler, httpError } = require('../middleware/error');

// GET /api/items/:id/comments (public)
router.get(
  '/items/:id/comments',
  asyncHandler(async (req, res) => {
    const comments = await Comment.find({ item: req.params.id }).sort({ createdAt: 1 }).populate('author', 'name role');
    res.json({ comments });
  })
);

// POST /api/items/:id/comments (logged-in users)
router.post(
  '/items/:id/comments',
  protect,
  asyncHandler(async (req, res) => {
    const text = String(req.body.text || '').trim();
    if (!text || text.length > 500) throw httpError(400, 'Comment must be 1 to 500 characters.');
    if (!(await Item.exists({ _id: req.params.id }))) throw httpError(404, 'Item not found.');
    const comment = await Comment.create({ item: req.params.id, author: req.user._id, text });
    res.status(201).json({ comment: await comment.populate('author', 'name role') });
  })
);

// DELETE /api/comments/:id (author or admin)
router.delete(
  '/comments/:id',
  protect,
  asyncHandler(async (req, res) => {
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw httpError(404, 'Comment not found.');
    if (req.user.role !== 'admin' && !comment.author.equals(req.user._id)) {
      throw httpError(403, 'You can only delete your own comments.');
    }
    await comment.deleteOne();
    res.json({ message: 'Comment deleted.' });
  })
);

module.exports = router;
