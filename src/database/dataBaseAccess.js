const Item = require('../models/items');
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Seed menu items
async function seedMenu() {
  await Item.deleteMany({});
  return await Item.insertMany([
    { name: 'Espresso', price: 3, category: 'Drinks', image: 'https://www.sharmispassions.com/wp-content/uploads/2012/07/espresso-coffee-recipe04.jpg' },
    { name: 'Latte', price: 4, category: 'Drinks', image: 'https://sleepyowl.co/cdn/shop/files/YHF02067_19_2_-min.jpg?v=1661156583' },
    { name: 'Cappuccino', price: 4.5, category: 'Drinks', image: 'https://multimedia.bbycastatic.ca/multimedia/products/500x500/144/14497/14497081.jpg' },
    { name: 'Croissant', price: 2.5, category: 'Pastries', image: 'https://cdn.tasteatlas.com/images/dishes/c743bfff128340e5b1a24f1e333f59f2.jpg' },
    { name: 'Blueberry Muffin', price: 3, category: 'Pastries', image: 'https://www.ambitiouskitchen.com/wp-content/uploads/2021/05/blueberrymuffins-4long.jpg' }
  ]);
}

// Get all menu items
async function getMenuItems() {
  return await Item.find({});
}

// Get a single item by ID
async function getItemById(itemId) {
  return await Item.findById(itemId);
}

// Register new user
async function registerUser({ username, email, password }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }
  
    const user = new User({ username, email, password });
    await user.save();

    // Generate token after signup
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );

    return { message: 'User registered successfully!', token  };
  }
  
  // Login user
  async function loginUser({ email, password }) {
    const user = await User.findOne({ email });
    if (!user) throw new Error('Invalid credentials');
  
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Invalid credentials');
  
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );
  
    return { message: 'Login successful', token };
  }
  

module.exports = {
  registerUser,
  loginUser,
  seedMenu,
  getMenuItems,
  getItemById,
};
