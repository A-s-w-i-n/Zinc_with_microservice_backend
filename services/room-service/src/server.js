import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import redis from "../../../shared/config/redis.js";
import {
  createRoom,
  addUserToRoom,
  getRoomInfo,
} from "./services/room.services.js";

dotenv.config();

const app = express();

// Configure CORS
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow if origin is the configured one, or if it's localhost/127.0.0.1 in dev
      if (
        !origin ||
        origin === allowedOrigin ||
        (allowedOrigin.includes("localhost") &&
          (origin.includes("localhost") || origin.includes("127.0.0.1")))
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());

// Connect to Redis
await redis.connect();

// Routes
app.post("/api/rooms/create", async (req, res) => {
  const { roomName, userName, userId } = req.body;
  try {
    const room = await createRoom(roomName, userId, userName);
    res.status(201).json({ success: true, room });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.post("/api/rooms/join", async (req, res) => {
  const { roomName, userName, userId } = req.body;
  try {
    const room = await addUserToRoom(roomName, userId, userName);
    res.status(200).json({ success: true, room });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.get("/api/rooms/:roomName", async (req, res) => {
  const { roomName } = req.params;
  try {
    const info = await getRoomInfo(roomName);
    res.status(200).json(info);
  } catch (error) {
    res.status(404).json({ exists: false });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Room Service running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down Room Service...");
  await redis.disconnect();
  process.exit(0);
});
