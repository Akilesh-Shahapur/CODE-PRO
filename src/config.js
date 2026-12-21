// Connects the frontend to the deployed backend URL (set VITE_API_URL in production).
// Falls back to local backend during development.
export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/+$/, "");
