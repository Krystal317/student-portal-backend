// routes/course.js
const express = require("express");
const Course = require("../models/Course");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const requireLecturer = require("../middleware/lecturerMiddleware");

const router = express.Router();

// ================== CONTROLLER + ROUTES ==================

// Create a new course (lecturer only)
router.post("/create-course", auth, requireLecturer, async (req, res) => {
  try {
    const { coursecode, coursetitle } = req.body;

    // ✅ Check manually first
    const existingCourse = await Course.findOne({ coursecode });
    if (existingCourse) {
      return res.status(400).json({ message: "Course with this code already exists" });
    }
  

    const course = new Course({
      coursecode,
      coursetitle,
      lecturer: req.user._id, // store lecturer's ID
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    // ✅ Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ message: "Course code must be unique" });
    }
    res.status(500).json({ message: error.message });
  }
});

// Get all courses
router.get("/display-course", auth, async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("lecturer", "name email")
      .populate("students", "name email");
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single course by ID
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("lecturer", "name email")
      .populate("students", "name email");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update course (only lecturer who created it)
router.put("/:id", auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.lecturer.toString() !== req.user) {
      return res.status(403).json({ message: "Not authorized" });
    }

    course.coursecode = req.body.coursecode || course.coursecode;
    course.coursetitle = req.body.coursetitle || course.coursetitle;

    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete course (only lecturer who created it)
router.delete("/:id", auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.lecturer.toString() !== req.user) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await course.deleteOne();
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Enroll student in course
router.post("/:id/enroll", auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (!course.students.includes(req.user)) {
      course.students.push(req.user);
      await course.save();
    }

    res.json({ message: "Enrolled successfully", course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Unenroll student from course
router.post("/:id/unenroll", auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    course.students = course.students.filter(
      (studentId) => studentId.toString() !== req.user
    );
    await course.save();

    res.json({ message: "Unenrolled successfully", course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
