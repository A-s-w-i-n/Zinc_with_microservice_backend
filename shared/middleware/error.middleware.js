/**
 * Global error handling middleware for Express
 */
export function errorHandler(err, req, res, next) {
  console.error("Error:", err);

  res.status(err.status || 500).json({
    error: {
      message: err.message || "Internal server error",
      status: err.status || 500,
    },
  });
}

/**
 * Handle WebSocket errors gracefully
 */
export function handleWebSocketError(error, ws) {
  console.error("WebSocket error:", error);

  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        type: "error",
        message: error.message || "An error occurred",
      }),
    );
  }
}
