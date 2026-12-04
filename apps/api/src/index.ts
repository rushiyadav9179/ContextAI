import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import documentRoutes from "./routes/document.routes.js";
import searchRoutes from "./routes/search.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import documentManagementRoutes from "./routes/document-management.routes.js";

const app = express();

// Trust the reverse proxy in production
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({
  limit: "100kb"
}));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

// AI request rate limiter
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "AI request limit reached. Please try again shortly."
  }
});

// Document upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Upload limit reached. Please try again later."
  }
});

app.use("/api", apiLimiter);

// Health route
app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "ContextAI API"
  });
});

// Protected resource consumption
app.use("/api/documents/upload", uploadLimiter);
app.use("/api/search", aiLimiter);
app.use("/api/chat", aiLimiter);

// Application routes
app.use("/api/documents", documentRoutes);
app.use("/api/documents", documentManagementRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/chat", chatRoutes);

// Unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

const port = Number(process.env.PORT || 4000);

// Local access only by default
const host =
  process.env.HOST ||
  (process.env.NODE_ENV === "production"
    ? "0.0.0.0"
    : "127.0.0.1");
    
app.listen(port, host, () => {
  console.log(
    `ContextAI API running at http://${host}:${port}`
  );
});