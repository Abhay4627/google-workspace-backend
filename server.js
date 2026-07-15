const express = require("express");
const dotenv = require("dotenv");
const passport = require("passport");
const sheetsRoutes = require("./routes/sheetsRoutes");

dotenv.config();

const connectDB = require("./config/db");

require("./config/passport");

const authRoutes = require("./routes/authRoutes");
const driveRoutes = require("./routes/driveRoutes");
const docsRoutes = require("./routes/docsRoutes");


// Connect MongoDB
connectDB();

const app = express();

app.use(express.json());

app.use(passport.initialize());

// Routes
app.use("/auth", authRoutes);
app.use("/drive", driveRoutes);
app.use("/docs", docsRoutes);
app.use("/sheets", sheetsRoutes);

// Home Route
app.get("/", (req, res) => {
  res.send("Google Workspace OAuth API is Running 🚀");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});