const Cart = require('../models/cart');
const MenuItem = require('../models/MenuItem');
const { calcLinePrice, validateSelection } = require('../utils/pricing');

function getCartFilter(req) {
  const userId = req.user?.id || null;
  const cartKey = req.query.cartKey || req.body.cartKey || null;
  return userId ? { userId } : { cartKey };
}

async function ensureCart(req) {
  const filter = getCartFilter(req);
  if (!filter.userId && !filter.cartKey) throw new Error('cartKey or userId required');
  let cart = await Cart.findOne(filter);
  if (!cart) cart = await Cart.create({ ...filter, items: [] });
  return cart;
}

exports.getCart = async (req, res) => {
  try {
    const filter = getCartFilter(req);
    if (!filter.userId && !filter.cartKey) return res.status(400).json({ error: 'cartKey or userId required' });
    const cart = await Cart.findOne(filter).lean();
    return res.json(cart || { items: [] });
  } catch (e) {
    console.error('getCart', e);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

exports.addItem = async (req, res) => {
  try {
    const { itemId, qty = 1, selected = {} } = req.body;
    const item = await MenuItem.findById(itemId).lean();
    if (!item) return res.status(404).json({ error: 'Item not found' });

    const errors = validateSelection(selected, item.modifiers || []);
    if (errors.length) return res.status(400).json({ error: 'Invalid selection', details: errors });

    const unitPrice = calcLinePrice(item.basePrice, selected, item.modifiers || []);
    const quantity = Math.max(1, parseInt(qty, 10));
    const lineTotal = Number((unitPrice * quantity).toFixed(2));

    const cart = await ensureCart(req);
    cart.items.push({ itemId: item._id, name: item.name, qty: quantity, selected, unitPrice, lineTotal });
    await cart.save();
    return res.status(201).json(cart);
  } catch (e) {
    console.error('addItem', e);
    res.status(500).json({ error: 'Failed to add item' });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { lineId } = req.params;
    const { qty, selected } = req.body;

    const cart = await ensureCart(req);
    const line = cart.items.id(lineId);
    if (!line) return res.status(404).json({ error: 'Line item not found' });

    const item = await MenuItem.findById(line.itemId).lean();
    if (!item) return res.status(404).json({ error: 'Item not found' });

    const sel = selected ?? line.selected;
    const q = qty ? Math.max(1, parseInt(qty, 10)) : line.qty;

    const errors = validateSelection(sel, item.modifiers || []);
    if (errors.length) return res.status(400).json({ error: 'Invalid selection', details: errors });

    const unitPrice = calcLinePrice(item.basePrice, sel, item.modifiers || []);
    line.selected = sel; line.qty = q; line.unitPrice = unitPrice; line.lineTotal = Number((unitPrice * q).toFixed(2));

    await cart.save();
    return res.json(cart);
  } catch (e) {
    console.error('updateItem', e);
    res.status(500).json({ error: 'Failed to update item' });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const { lineId } = req.params;
    const cart = await ensureCart(req);
    const line = cart.items.id(lineId);
    if (!line) return res.status(404).json({ error: 'Line item not found' });
    line.remove();
    await cart.save();
    return res.json(cart);
  } catch (e) {
    console.error('removeItem', e);
    res.status(500).json({ error: 'Failed to remove item' });
  }
};
