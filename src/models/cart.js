// /src/models/cart.js
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    userId: { type: String, index: true, required: true }, // from auth middleware
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    name:   { type: String, required: true },

    // names the frontend & routes expect
    quantity:      { type: Number, default: 1, min: 1 },
    customizations:{ type: Object, default: {} }, // { size, milk, sugar, heat }
    unitPrice:     { type: Number, required: true },
    totalPrice:    { type: Number, required: true }
  },
  { timestamps: true }
);

// Export as CartItem (the routes already treat it like that)
module.exports = mongoose.model('CartItem', cartItemSchema);



//Old version 
// const mongoose = require('mongoose');

// const CartItemSchema = new mongoose.Schema({
//   itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
//   name: String,
//   qty: { type: Number, default: 1, min: 1 },
//   selected: { type: Object, default: {} },
//   unitPrice: { type: Number, required: true },
//   lineTotal: { type: Number, required: true }
// }, { timestamps: true });

// const CartSchema = new mongoose.Schema({
//   userId: { type: String, index: true },   // optional
//   cartKey: { type: String, index: true },  // guest carts
//   items: { type: [CartItemSchema], default: [] }
// }, { timestamps: true });

// module.exports = mongoose.model('Cart', CartSchema);
