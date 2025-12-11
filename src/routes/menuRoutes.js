const express = require('express');
const router = express.Router();
const Item = require('../models/items');

//  GET all menu items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find({});
    res.json(items);
  } catch (err) {
    console.error('Error fetching menu items:', err);
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

//  SEED route: Add default menu items
router.get('/seed', async (req, res) => {
  try {
    await Item.deleteMany({});
    await Item.insertMany([
      {
        name: 'Espresso',
        price: 3,
        category: 'Drinks',
        image: 'https://www.sharmispassions.com/wp-content/uploads/2012/07/espresso-coffee-recipe04.jpg'
      },
      {
        name: 'Latte',
        price: 4,
        category: 'Drinks',
        image: 'https://sleepyowl.co/cdn/shop/files/YHF02067_19_2_-min.jpg?v=1661156583'
      },
      {
        name: 'Cappuccino',
        price: 4.5,
        category: 'Drinks',
        image: 'https://multimedia.bbycastatic.ca/multimedia/products/500x500/144/14497/14497081.jpg'
      },
      {
        name: 'Croissant',
        price: 2.5,
        category: 'Pastries',
        image: 'https://cdn.tasteatlas.com/images/dishes/c743bfff128340e5b1a24f1e333f59f2.jpg'
      },
      {
        name: 'Blueberry Muffin',
        price: 3,
        category: 'Pastries',
        image: 'https://www.ambitiouskitchen.com/wp-content/uploads/2021/05/blueberrymuffins-4long.jpg'
      }
    ]);
    res.send('✅ Menu seeded successfully!');
  } catch (err) {
    console.error('Error seeding menu:', err);
    res.status(500).json({ error: 'Failed to seed menu' });
  }
});


// MENU PREVIEW: Return 4 random items
router.get("/preview", async (req, res) => {
  try {
    const items = await Item.aggregate([{ $sample: { size: 4 } }]);
    res.json(items);
  } catch (err) {
    console.error("Error fetching menu preview:", err);
    res.status(500).json({ error: "Failed to fetch preview" });
  }
});


module.exports = router;
