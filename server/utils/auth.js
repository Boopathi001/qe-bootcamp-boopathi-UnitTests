import { users } from "../data/users.js";

// Resolves the user id from an "Authorization: Bearer mock-token-<id>" header.
// Returns null for missing, malformed or unknown tokens.
export function getUserIdFromAuthHeader(header) {
  if (!header || typeof header !== "string") return null;
  const match = /^Bearer mock-token-(\d+)$/.exec(header.trim());
  if (!match) return null;
  const id = Number(match[1]);
  return users.some((u) => u.id === id) ? id : null;
}

export function requireAuth(req, res, next) {
  const userId = getUserIdFromAuthHeader(req.headers.authorization);
  if (userId === null) {
    return res.status(401).json({ error: "Authentication required" });
  }
  req.userId = userId;
  next();
}
