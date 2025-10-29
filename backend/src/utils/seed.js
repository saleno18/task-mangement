require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const bcrypt = require('bcryptjs');

const seed = async () => {
  await connectDB();
  try {
    await User.deleteMany({});
    await Task.deleteMany({});

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    const user = new User({ name: 'Demo User', email: 'demo@example.com', password });
    await user.save();

    const tasks = [
      { user: user._id, title: 'Buy groceries', description: 'Milk, Eggs, Bread', completed: false },
      { user: user._id, title: 'Send report', description: 'Monthly sales', completed: true },
      { user: user._id, title: 'Read book', description: 'Finish chapter 4', completed: false }
    ];

    await Task.insertMany(tasks);
    console.log('Seeded DB');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
