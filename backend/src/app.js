const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/errorHandler");

const projectRoutes = require("./routes/project.routes");

const issueRoutes = require("./routes/issue.routes");

const dashboardRoutes = require("./routes/dashboard.routes");

const activityRoutes = require("./routes/activity.routes");

const commentRoutes = require("./routes/comment.routes");

const app = express();

// Security Headers
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Parse JSON
app.use(express.json({ limit: "10kb" }));

// Parse Cookies
app.use(cookieParser());

// API Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

// Health Check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FixFlow API is running successfully",
  });
});

// Authentication Routes
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/projects", projectRoutes);

app.use("/api/v1", issueRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);

app.use("/api/v1", activityRoutes);

app.use("/api/v1", commentRoutes);

// Handle unknown routes
app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  error.isOperational = true;

  next(error);
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
