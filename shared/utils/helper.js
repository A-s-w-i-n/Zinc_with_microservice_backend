/**
 * Generate a random unique ID
 * @returns {string}
 */
export function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

/**
 * WebSocket heartbeat function to keep connection alive
 * @this {WebSocket}
 */
export function heartbeat() {
  this.isAlive = true;
}
