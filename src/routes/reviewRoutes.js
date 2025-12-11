const express = require("express");
const jwt = require("jsonwebtoken");
const Review = require("../models/review");

const router = express.Router();

/**
 * Helper: try to get userId from Authorization header (optional)
 * If there is no/invalid token, we just return null and keep going.
 */
function getUserIdFromHeader(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret");
    return payload.userId || null;
  } catch {
    return null;
  }
}

/**
 * POST /api/reviews/create
 * Body: { username, rating, message, category? }
 * Used by feedback.js when you submit a review form.
 */
router.post("/create", async (req, res) => {
  try {
    const { username, rating, message, category } = req.body;

    if (!username || !rating || !message) {
      return res
        .status(400)
        .json({ error: "username, rating and message are required" });
    }

    const userId = getUserIdFromHeader(req);

    const review = await Review.create({
      username,
      rating,
      message,
      category: category || "general",
      userId
    });

    res.status(201).json(review);
  } catch (err) {
    console.error("Error creating review:", err);
    res.status(500).json({ error: "Failed to create review" });
  }
});

/**
 * GET /api/reviews/my
 * Returns the current user's reviews if a valid JWT is present.
 * If no token, it will just return an empty array (frontend will show
 * "You haven’t submitted any reviews yet", which is fine).
 */
router.get("/my", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);

    if (!userId) {
      // Not logged in → treat as "no reviews"
      return res.json([]);
    }

    const reviews = await Review.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(reviews);
  } catch (err) {
    console.error("Error fetching my reviews:", err);
    res.status(500).json({ error: "Failed to load reviews" });
  }
});

/**
 * GET /api/reviews/all
 * Used for the "Recent Customer Reviews" list.
 */
router.get("/all", async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(reviews);
  } catch (err) {
    console.error("Error fetching all reviews:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

module.exports = router;
