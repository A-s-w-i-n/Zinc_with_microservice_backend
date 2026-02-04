import http from "http";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";
import redis from "../../../shared/config/redis.js";
import {
  HEARTBEAT_INTERVAL,
  REDIS_CHANNELS,
} from "../../../shared/utils/constants.js";
import { heartbeat } from "../../../shared/utils/helper.js";
import {
  registerConnection,
  registerUserMetadata,
  removeConnection,
  sendToClient,
  sendToUser,
  sendToRoom,
  getConnection,
} from "./services/connection.services.js";
import {
  handleOffer,
  handleAnswer,
  handleIceCandidate,
} from "./handlers/webrtc.handlers.js";
import {
  handleToggleVideo,
  handleToggleAudio,
} from "./handlers/media.handlers.js";

dotenv.config();

const server = http.createServer();
const wss = new WebSocketServer({ server });

// Connections to Redis
await redis.connect();

// Create a separate subscriber client
const redisSubscriber = redis.duplicate();
await redisSubscriber.connect();

// Subscribe to room events
await redisSubscriber.subscribe(REDIS_CHANNELS.ROOM_EVENTS, (message) => {
  try {
    const event = JSON.parse(message);
    const { type, roomName, userId, userName, users } = event;

    console.log(
      `Received event from Room Service: ${type} for room ${roomName}`,
    );

    // Relay event to local clients in the room
    switch (type) {
      case "user-joined":
        sendToRoom(
          roomName,
          "user-joined",
          {
            userId,
            userName,
            users,
          },
          getConnection(userId),
        ); // Exclude the sender if they are local
        break;

      case "user-left":
        sendToRoom(roomName, "user-left", {
          userId,
          users,
        });
        break;
    }
  } catch (error) {
    console.error("Error processing Redis event:", error);
  }
});

wss.on("connection", (ws, req) => {
  // Extract connectionId from query params or headers
  const url = new URL(req.url, `http://${req.headers.host}`);
  const connectionId = url.searchParams.get("userId");

  // Extract and verify origin
  const origin = req.headers.origin?.replace(/\/$/, "");
  const allowedOrigin = (
    process.env.FRONTEND_URL || "http://localhost:5173"
  ).replace(/\/$/, "");

  // In development, allow both localhost and 127.0.0.1
  const isLocalDev =
    allowedOrigin.includes("localhost") || allowedOrigin.includes("127.0.0.1");
  const isAllowed =
    origin === allowedOrigin ||
    (isLocalDev && origin?.includes("127.0.0.1")) ||
    (isLocalDev && origin?.includes("localhost"));

  if (origin && !isAllowed) {
    console.log(`Connection rejected: unauthorized origin ${origin}`);
    ws.close(4003, "Unauthorized origin");
    return;
  }

  if (!connectionId) {
    console.log("Connection rejected: missing userId");
    ws.close(4001, "Missing userId");
    return;
  }

  console.log(`WebSocket connected: ${connectionId}`);
  registerConnection(connectionId, ws);

  ws.isAlive = true;
  ws.on("pong", heartbeat);

  // Handle incoming messages
  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message.toString());
      const { type, ...payload } = data;

      switch (type) {
        case "init":
          // User identifies themselves with room
          registerUserMetadata(connectionId, payload);
          break;

        case "offer":
          handleOffer(ws, connectionId, payload);
          break;

        case "answer":
          handleAnswer(ws, connectionId, payload);
          break;

        case "ice-candidate":
          handleIceCandidate(ws, connectionId, payload);
          break;

        case "toggle-video":
          handleToggleVideo(ws, connectionId, payload);
          break;

        case "toggle-audio":
          handleToggleAudio(ws, connectionId, payload);
          break;

        default:
          console.log("Unknown message type:", type);
      }
    } catch (error) {
      console.error("Error parsing message:", error);
      sendToClient(ws, "error", { message: "Invalid message format" });
    }
  });

  // Handle disconnection
  ws.on("close", async () => {
    console.log(`WebSocket disconnected: ${connectionId}`);
    removeConnection(connectionId);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
  });
});

// Set up heartbeat interval
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      return ws.terminate();
    }
    ws.isAlive = false;
    ws.ping();
  });
}, HEARTBEAT_INTERVAL);

wss.on("close", () => {
  clearInterval(interval);
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Signaling Service running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down Signaling Service...");
  wss.close();
  await redisSubscriber.disconnect();
  await redis.disconnect();
  process.exit(0);
});
