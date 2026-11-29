// Fills the database with an admin, two students, 12 sample items, claims and comments.
// WARNING: this DELETES existing users, items, claims and comments. Run it once: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');
const Comment = require('./models/Comment');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({}), Comment.deleteMany({})]);

  const hash = (p) => bcrypt.hash(p, 10);
  const [admin, s1, s2] = await User.create([
    { name: 'Campus Admin', email: 'admin@sai.edu', password: await hash('Admin@123'), role: 'admin' },
    { name: 'Student One', email: 'student1@sai.edu', password: await hash('Student@123') },
    { name: 'Student Two', email: 'student2@sai.edu', password: await hash('Student@123') },
  ]);

  const rows = [
    ['lost', 'Black wireless earbuds case', 'Electronics', 'Black charging case for earbuds with a small scratch on the lid. Left it after the evening lecture.', 'Library, 2nd floor', 1, s1],
    ['found', 'Blue steel water bottle', 'Other', 'Found a blue 750 ml steel bottle with a sticker of a mountain. Kept at the security desk.', 'Cafeteria', 2, s2],
    ['lost', 'Student ID card', 'ID & Cards', 'Sai University ID card in a clear holder. Name starts with R. Please contact me if found.', 'Main Block, near lift', 3, s2],
    ['found', 'Set of three keys on a red ring', 'Keys', 'Three keys on a red ring with a small plastic fox keychain. Found on a bench.', 'Basketball court', 3, s1],
    ['lost', 'Calculus textbook', 'Books & Stationery', 'Thomas Calculus, 14th edition, with my name written inside the front cover and yellow highlights.', 'Seminar Hall B', 4, s1],
    ['found', 'Grey hoodie', 'Clothing', 'Grey zip-up hoodie, size M, left on a chair after the sports meet.', 'Sports Complex', 5, s2],
    ['lost', 'Black backpack with laptop', 'Bags', 'Black 20 L backpack with a laptop and a charger inside. Reward for safe return.', 'Bus stop near Gate 2', 6, s2],
    ['found', 'Silver wrist watch', 'Accessories', 'Silver analog watch with a brown leather strap. Found near the sink.', 'Hostel Block C washroom', 7, s1],
    ['lost', 'Scientific calculator Casio fx-991', 'Electronics', 'Casio fx-991EX with a blue cover. My initials AK are on the back.', 'Lab 204', 8, s1],
    ['found', 'Prescription glasses', 'Accessories', 'Black round-frame glasses in a green case. Handed to the front office.', 'Auditorium lobby', 9, s2],
    ['lost', 'Navy blue umbrella', 'Other', 'Large navy umbrella with a wooden handle. Probably left at the entrance after rain.', 'Admin Block entrance', 10, s2],
    ['found', 'USB pen drive 64 GB', 'Electronics', 'SanDisk 64 GB pen drive with a black cap. Found plugged into a lab computer.', 'Computer Lab 1', 11, s1],
  ];
  const items = await Item.create(
    rows.map(([type, title, category, description, location, ago, owner]) => ({
      type, title, category, description, location, date: daysAgo(ago), owner: owner._id,
    }))
  );

  await Claim.create([
    { item: items[3]._id, claimant: s2._id, message: 'These are my hostel room keys. The fox keychain was a gift from my sister.' },
    { item: items[1]._id, claimant: s1._id, message: 'This is my bottle. It has a dent near the base and my initials under the sticker.' },
  ]);
  await Comment.create([
    { item: items[0]._id, author: s2._id, text: 'I think I saw a black case near the printers on the 2nd floor. Check there.' },
    { item: items[0]._id, author: s1._id, text: 'Thank you! I will go and look now.' },
    { item: items[1]._id, author: admin._id, text: 'Items kept at security are held for 30 days.' },
  ]);

  console.log('Seeded: 3 users, 12 items, 2 claims, 3 comments');
  console.log('Admin:   admin@sai.edu    / Admin@123');
  console.log('Student: student1@sai.edu / Student@123');
  console.log('Student: student2@sai.edu / Student@123');
  await mongoose.disconnect();
})();
