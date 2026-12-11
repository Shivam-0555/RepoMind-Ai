
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import githubRoutes from "./routes/github.routes";
import chatRoutes from "./routes/chat.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Welcome to RepoMind AI Backend!");
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "RepoMind AI backend is running!"
  });
});

app.use("/api/github", githubRoutes);
app.use("/api/chat", chatRoutes);

app.listen(PORT, () => {
  console.log(`RepoMind AI server running on http://localhost:${PORT}`);
});
