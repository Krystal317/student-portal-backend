// routes/feedback.js
const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");
const Course = require("../models/Course");
const auth = require("../middleware/authMiddleware"); // your auth middleware

// ================= CONTROLLERS + ROUTES =================

// Create a new feedback
router.post("/", auth, async (req, res) => {
  try {
    const { course, rating, comment } = req.body;

    // Check if course exists
    const courseExists = await Course.findById(course);
    if (!courseExists) return res.status(404).json({ message: "Course not found" });

    // Prevent duplicate feedback
    const existing = await Feedback.findOne({ course, user: req.user._id });
    if (existing)
      return res.status(400).json({ message: "You have already submitted feedback for this course" });

    const feedback = await Feedback.create({
      course,
      user: req.user._id,
      rating,
      comment,
    });

    res.status(201).json(feedback);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all feedbacks
router.get("/display-feedback", async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("course", "title")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get feedbacks by course
router.get("/course/:courseId", async (req, res) => {
  try {
    const { courseId } = req.params;
    const feedbacks = await Feedback.find({ course: courseId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update feedback (only owner)
router.put("/:feedbackId", auth, async (req, res) => {
  try {
    const { feedbackId } = req.params;
    const { rating, comment } = req.body;

    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });

    if (feedback.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this feedback" });

    feedback.rating = rating ?? feedback.rating;
    feedback.comment = comment ?? feedback.comment;

    await feedback.save();
    res.status(200).json(feedback);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete feedback (owner or admin)
router.delete("/:feedbackId", auth, async (req, res) => {
  try {
    const { feedbackId } = req.params;

    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });

    if (feedback.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized to delete this feedback" });

    await feedback.remove();
    res.status(200).json({ message: "Feedback deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
