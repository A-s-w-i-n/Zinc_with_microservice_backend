import {
  sendToUser,
  getUserMetadata,
} from "../services/connection.services.js";

/**
 * Handle WebRTC offer message
 */
export function handleOffer(ws, connectionId, { offer, targetId }) {
  const metadata = getUserMetadata(connectionId);
  sendToUser(targetId, "offer", {
    offer,
    from: connectionId,
    userName: metadata?.userName,
  });
}

/**
 * Handle WebRTC answer message
 */
export function handleAnswer(ws, connectionId, { answer, targetId }) {
  const metadata = getUserMetadata(connectionId);
  sendToUser(targetId, "answer", {
    answer,
    from: connectionId,
    userName: metadata?.userName,
  });
}

/**
 * Handle ICE candidate message
 */
export function handleIceCandidate(ws, connectionId, { candidate, targetId }) {
  sendToUser(targetId, "ice-candidate", { candidate, from: connectionId });
}
