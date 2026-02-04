import { sendToRoom } from "../services/connection.services.js";

/**
 * Handle video toggle message
 */
export function handleToggleVideo(ws, connectionId, { roomName, enabled }) {
  sendToRoom(
    roomName,
    "user-video-toggle",
    {
      userId: connectionId,
      enabled,
    },
    ws,
  );
}

/**
 * Handle audio toggle message
 */
export function handleToggleAudio(ws, connectionId, { roomName, enabled }) {
  sendToRoom(
    roomName,
    "user-audio-toggle",
    {
      userId: connectionId,
      enabled,
    },
    ws,
  );
}
