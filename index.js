// server.js
const express = require("express");
const connectDB=require('./config/db')
const user_controller= require('./controllers/user_controller')
const feedback_controller=require('./controllers/feedback_controller')
const cors=require("cors")
const course_controller= require('./controllers/course_controller')
const dotenv = require("dotenv");


dotenv.config();

const app = express();
app.use(express.json()); // to parse JSON bodies
app.use(cors())

connectDB();

//Routes
app.use("/api/users",user_controller)
app.use("/api/course",course_controller)
app.use("/api/feedback",feedback_controller)


// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
