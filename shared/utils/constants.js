// Application constants
export const MAX_ROOM_USERS = 6;
export const HEARTBEAT_INTERVAL = 30000; // 30 seconds

// Redis Channels
export const REDIS_CHANNELS = {
  ROOM_EVENTS: "room-events",
};

// WebSocket message types
export const MESSAGE_TYPES = {
  CREATE_ROOM: "create-room",
  JOIN_ROOM: "join-room",
  OFFER: "offer",
  ANSWER: "answer",
  ICE_CANDIDATE: "ice-candidate",
  TOGGLE_VIDEO: "toggle-video",
  TOGGLE_AUDIO: "toggle-audio",
  GET_ROOM_INFO: "get-room-info",
  ROOM_CREATED: "room-created",
  ROOM_JOINED: "room-joined",
  ROOM_ERROR: "room-error",
  ROOM_INFO: "room-info",
  USER_JOINED: "user-joined",
  USER_LEFT: "user-left",
  USER_VIDEO_TOGGLE: "user-video-toggle",
  USER_AUDIO_TOGGLE: "user-audio-toggle",
  ERROR: "error",
};
