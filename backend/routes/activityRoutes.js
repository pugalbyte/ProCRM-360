
const express = require("express");
const router = express.Router();

const Activity = require("../models/Activity");
const authMiddleware = require("../middleware/authMiddleware");

// Get logged-in user's activities
router.get("/", authMiddleware, async (req, res) => {
  try {
    const activities = await Activity.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("user", "name email");

    res.json(activities);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch activities",
    });
  }
});

module.exports = router;
