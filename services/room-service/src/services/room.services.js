import redis from "../../../../shared/config/redis.js";
import {
  MAX_ROOM_USERS,
  REDIS_CHANNELS,
} from "../../../../shared/utils/constants.js";

/**
 * Create a new room in Redis
 */
export async function createRoom(roomName, userId, userName) {
  const roomExists = await redis.exists(roomName);

  if (roomExists) {
    throw new Error("Room already exists");
  }

  const roomData = {
    id: roomName,
    creator: userId,
    users: [{ id: userId, name: userName }],
    createdAt: new Date().toISOString(),
  };

  await redis.set(roomName, JSON.stringify(roomData));

  console.log(`Room created: ${roomName} by ${userName}`);
  return roomData;
}

/**
 * Add user to an existing room
 */
export async function addUserToRoom(roomName, userId, userName) {
  const roomData = await redis.get(roomName);

  if (!roomData) {
    throw new Error("Room does not exist");
  }

  const room = JSON.parse(roomData);

  // Check if room is full
  if (room.users.length >= MAX_ROOM_USERS) {
    throw new Error("Room is full");
  }

  // Add user to room
  room.users.push({ id: userId, name: userName });

  // Save updated room back to Redis
  await redis.set(roomName, JSON.stringify(room));

  // Publish event to Signaling Service
  await redis.publish(
    REDIS_CHANNELS.ROOM_EVENTS,
    JSON.stringify({
      type: "user-joined",
      roomName,
      userId,
      userName,
      users: room.users,
    }),
  );

  console.log(`${userName} joined room: ${roomName}`);
  return room;
}

/**
 * Get room information (metadata)
 */
export async function getRoomInfo(roomName) {
  const roomData = await redis.get(roomName);

  if (roomData) {
    const room = JSON.parse(roomData);
    return {
      exists: true,
      userCount: room.users.length,
      maxUsers: MAX_ROOM_USERS,
    };
  }

  return { exists: false };
}

/**
 * Delete room from Redis
 */
export async function deleteRoom(roomName) {
  await redis.del(roomName);
  console.log(`Room deleted: ${roomName}`);
}

/**
 * Remove user from room
 */
export async function removeUserFromRoom(roomName, userId) {
  const roomData = await redis.get(roomName);

  if (!roomData) {
    return null;
  }

  const room = JSON.parse(roomData);

  // Remove user from room
  room.users = room.users.filter((u) => u.id !== userId);

  // Update room in Redis
  await redis.set(roomName, JSON.stringify(room));

  // Publish event to Signaling Service
  await redis.publish(
    REDIS_CHANNELS.ROOM_EVENTS,
    JSON.stringify({
      type: "user-left",
      roomName,
      userId,
      users: room.users,
    }),
  );

  return room;
}
