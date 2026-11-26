
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

// Resolve the server directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env
dotenv.config({
  path: path.join(__dirname, ".env"),
  override: true,
});

// Initialize Express
const app = express();
const port = process.env.PORT || 5000;

// Allowed frontend origins
const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

// Middleware
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("Origin is not allowed by CORS")
      );
    },
    credentials: false,
  })
);

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "smart-task-manager-api",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);

  res.status(err.status || 500).json({
    message: err.message || "Something went wrong.",
  });
});

// Start server
async function start() {
  try {
    console.log("--------------------------------");
    console.log("Starting Smart Task Manager API");
    console.log("--------------------------------");

    // Environment validation
    console.log(
      "MONGO_URI loaded:",
      Boolean(process.env.MONGO_URI)
    );

    console.log(
      "JWT_SECRET loaded:",
      Boolean(process.env.JWT_SECRET)
    );

    // Validate MongoDB URI
    const mongoURI = process.env.MONGO_URI?.trim();

    if (!mongoURI) {
      throw new Error(
        "MONGO_URI is missing. Check server/.env"
      );
    }

    if (
      !mongoURI.startsWith("mongodb://") &&
      !mongoURI.startsWith("mongodb+srv://")
    ) {
      throw new Error(
        "Invalid MONGO_URI. It must start with mongodb:// or mongodb+srv://"
      );
    }

    // Validate JWT secret
    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error(
        "JWT_SECRET must contain at least 32 characters."
      );
    }

    // Connect MongoDB
    console.log("Connecting to MongoDB...");

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");

    // Start API server
    app.listen(port, () => {
      console.log("--------------------------------");
      console.log(`API listening on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log("--------------------------------");
    });

  } catch (error) {
    console.error("Unable to start API:", error.message);
    process.exit(1);
  }
}

// Run application
start();
