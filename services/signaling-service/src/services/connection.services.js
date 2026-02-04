import redis from "../../../../shared/config/redis.js";

// In-memory storage for local active connections
const connections = new Map();
const userMetadata = new Map(); // Track metadata locally

/**
 * Register a new WebSocket connection
 */
export function registerConnection(connectionId, ws) {
  connections.set(connectionId, ws);
}

/**
 * Register user metadata locally (room, name)
 */
export function registerUserMetadata(connectionId, { userName, roomName }) {
  userMetadata.set(connectionId, { userName, roomName });
}

/**
 * Get WebSocket connection by ID
 */
export function getConnection(connectionId) {
  return connections.get(connectionId);
}

/**
 * Get user metadata by connection ID
 */
export function getUserMetadata(connectionId) {
  return userMetadata.get(connectionId);
}

/**
 * Remove connection and metadata
 */
export function removeConnection(connectionId) {
  connections.delete(connectionId);
  userMetadata.delete(connectionId);
}

/**
 * Send message to a specific WebSocket client
 */
export function sendToClient(ws, type, data) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type, ...data }));
  }
}

/**
 * Send message to a specific user by their connection ID
 */
export function sendToUser(targetId, type, data) {
  const ws = connections.get(targetId);
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type, ...data }));
  }
}

/**
 * Send message to all users in a room
 * This now uses Redis to fetch room users
 */
export async function sendToRoom(roomName, type, data, excludeWs = null) {
  const roomData = await redis.get(roomName);
  if (roomData) {
    const room = JSON.parse(roomData);
    room.users.forEach((user) => {
      const userWs = connections.get(user.id);
      if (userWs && userWs !== excludeWs && userWs.readyState === 1) {
        sendToClient(userWs, type, data);
      }
    });
  }
}
