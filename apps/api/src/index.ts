import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import documentRoutes from "./routes/document.routes.js";
import searchRoutes from "./routes/search.routes.js"; 
import chatRoutes from "./routes/chat.routes.js";

dotenv.config();

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Health route
app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "ContextAI API"
  });
});

// Document routes
app.use("/api/documents", documentRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/chat", chatRoutes);

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`ContextAI API running on port ${port}`);
});