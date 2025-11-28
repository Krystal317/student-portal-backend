// middleware/requireLecturer.js
const requireLecturer = (req, res, next) => {
  if (req.user.role !== "lecturer") {
    return res.status(403).json({ message: "Only lecturers are allowed to perform this action" });
  }
  next();
};

module.exports = requireLecturer;
