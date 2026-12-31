import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import membershipPlanRoutes from "./routes/membershipPlanRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import trainerRoutes from "./routes/trainerRoutes.js";
import trainerAssignmentRoutes from "./routes/trainerAssignmentRoutes.js";
import trainingSessionRoutes from "./routes/trainingSessionRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import roleDashboardRoutes from "./routes/roleDashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/membership-plans",
  membershipPlanRoutes
);
app.use(
  "/api/subscriptions",
  subscriptionRoutes
);
app.use(
  "/api/payments",
  paymentRoutes
);
app.use(
  "/api/attendance",
  attendanceRoutes
);
app.use(
  "/api/trainers",
  trainerRoutes
);
app.use(
  "/api/trainer-assignments",
  trainerAssignmentRoutes
);
app.use(
  "/api/training-sessions",
  trainingSessionRoutes
);
app.use(
  "/api/dashboard",
  dashboardRoutes
);
app.use(
  "/api/analytics",
  analyticsRoutes
);

app.use(
  "/api/my-dashboard",
  roleDashboardRoutes
);

app.use(
  "/api/reports",
  reportRoutes
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Dynamics Gym API is running",
    version: "1.0.0",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Dynamics Gym API is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : err.message || "Internal server error.",
  });
});

export default app;