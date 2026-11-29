const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Books & Stationery', 'ID & Cards', 'Keys', 'Clothing', 'Bags', 'Accessories', 'Other'];

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: Date, required: true },
    status: { type: String, enum: ['open', 'claimed'], default: 'open' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    image: { type: { data: Buffer, contentType: String }, select: false },
    hasImage: { type: Boolean, default: false },
  },
  { timestamps: true }
);
itemSchema.index({ createdAt: -1 });

const Item = mongoose.model('Item', itemSchema);
Item.CATEGORIES = CATEGORIES;
module.exports = Item;
