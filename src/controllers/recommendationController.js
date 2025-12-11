const mongoose = require("mongoose");
const Item = require("../models/items");
const Order = require("../models/order");

function daysAgo(n){ const d = new Date(); d.setDate(d.getDate()-n); return d; }

async function getOrderCount(userId){
  if (!userId) return 0;
  return Order.countDocuments({ userId });
}

async function getPurchasedItemIds(userId){
  if (!userId) return [];
  const rows = await Order.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $unwind: "$items" },
    { $group: { _id: "$items.itemId" } }
  ]);
  return rows.map(r => r._id);
}

async function getTopSubcategories(userId, limit = 3){
  const since = daysAgo(90);
  const rows = await Order.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), createdAt: { $gte: since } } },
    { $unwind: "$items" },
    { $lookup: { from: "items", localField: "items.itemId", foreignField: "_id", as: "it" } },
    { $unwind: "$it" },
    { $group: { _id: "$it.subcategory", qty: { $sum: "$items.qty" }, cat: { $first: "$it.category" } } },
    { $match: { _id: { $ne: null } } },
    { $sort: { qty: -1 } },
    { $limit: limit }
  ]);
  return rows.map(r => ({ sub: r._id, cat: r.cat }));
}

async function getUserCategories(userId){
  const rows = await Order.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $unwind: "$items" },
    { $lookup: { from: "items", localField: "items.itemId", foreignField: "_id", as: "it" } },
    { $unwind: "$it" },
    { $group: { _id: "$it.category" } },
  ]);
  return rows.map(r => r._id).filter(Boolean);
}

async function rankByRecentPopularity(candidates, limit){
  if (!candidates.length) return [];
  const since = daysAgo(60);
  const pop = await Order.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.itemId", qty: { $sum: "$items.qty" } } },
  ]);
  const popMap = new Map(pop.map(p => [String(p._id), p.qty]));
  return candidates
    .map(i => ({ i, s: popMap.get(String(i._id)) || 0 }))
    .sort((a,b) => b.s - a.s)
    .slice(0, limit)
    .map(x => x.i);
}

async function getPopularItems(limit = 8, categoryFilter = null){
  const since = daysAgo(60);
  const pipeline = [
    { $match: { createdAt: { $gte: since } } },
    { $unwind: "$items" },
    { $lookup: { from: "items", localField: "items.itemId", foreignField: "_id", as: "it" } },
    { $unwind: "$it" },
  ];
  if (categoryFilter) pipeline.push({ $match: { "it.category": categoryFilter } });
  pipeline.push(
    { $group: { _id: "$items.itemId", qty: { $sum: "$items.qty" } } },
    { $sort: { qty: -1 } },
    { $limit: limit }
  );

  const agg = await Order.aggregate(pipeline);
  if (agg.length){
    const ids = agg.map(a => a._id);
    const items = await Item.find({ _id: { $in: ids } });
    const rank = new Map(ids.map((id,i)=>[String(id), i]));
    items.sort((a,b)=>(rank.get(String(a._id))??0)-(rank.get(String(b._id))??0));
    return items;
  }
  const q = categoryFilter ? { popular: true, category: categoryFilter } : { popular: true };
  let items = await Item.find(q).limit(limit);
  if (!items.length) items = await Item.find(categoryFilter ? { category: categoryFilter } : {}).limit(limit);
  return items;
}

exports.getRecommendations = async (req, res) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ error: "Unauthenticated" });

  const limit = Math.min(parseInt(req.query.limit || "8",10), 24);

  try {
    const orderCount = await getOrderCount(userId);
    if (orderCount < 2){
      const popular = await getPopularItems(limit, null);
      return res.json({ strategy: "popular", items: popular });
    }

    const purchasedIds = await getPurchasedItemIds(userId);
    const topSubs = await getTopSubcategories(userId);
    let items = [];

    // subcategory-first
    if (topSubs.length){
      const subs = topSubs.map(s => s.sub);
      items = await Item.find({ subcategory: { $in: subs }, _id: { $nin: purchasedIds } });
    }

    // fallback: user categories
    if (!items.length){
      const cats = await getUserCategories(userId);
      if (cats.length){
        items = await Item.find({ category: { $in: cats }, _id: { $nin: purchasedIds } });
      }
    }

    if (!items.length){
      return res.json({ strategy: "none", items: [] });
    }

    const ranked = await rankByRecentPopularity(items, limit);
    return res.json({ strategy: "recommended", items: ranked });
  } catch (e) {
    console.error("[recs] error:", e);
    return res.status(500).json({ strategy: "error", items: [], error: "Failed to compute recommendations" });
  }
};
