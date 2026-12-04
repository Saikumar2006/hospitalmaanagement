
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authMiddleware = require("./middleware/authMiddleware");

// Import all route files
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientroutes");
const doctorRoutes = require("./routes/doctorroutes");
const admissionRoutes = require("./routes/admisssionroutes");

// Initialize Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Main route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Hospital Management System API is running!",
    status: "Success",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/patients", authMiddleware, patientRoutes);
app.use("/api/doctors", authMiddleware, doctorRoutes);
app.use("/api/admissions", authMiddleware, admissionRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  res.status(500).json({
    message: "Internal Server Error",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("Hospital Management System");
      console.log("MongoDB connected successfully");
      console.log(`Server running on port ${PORT}`);
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
