import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "ContextAI API"
  });
});

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`ContextAI API running on port ${port}`);
});
