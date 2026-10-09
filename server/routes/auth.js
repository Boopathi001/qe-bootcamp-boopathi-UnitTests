import { Router } from "express";
import { randomUUID } from "node:crypto";
import { findUser, findUserByUsername, usernameExists, users } from "../data/users.js";
import { createResetToken, validateResetToken } from "../data/resetTokens.js";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  const user = findUser(username, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid username or password" });
  }
  res.json({ id: user.id, username: user.username, token: `mock-token-${user.id}` });
});

router.post("/signup", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  if (usernameExists(username)) {
    return res.status(409).json({ error: "Username already exists" });
  }
  const newUser = { id: users.length + 1, username, password };
  users.push(newUser);
  res.status(201).json({ id: newUser.id, username: newUser.username });
});

const FORGOT_PASSWORD_MESSAGE =
  "If an account exists for that username, a password reset link has been generated.";

// There is no real email delivery, so the reset token is logged and returned in the
// response. Unknown usernames get an identically shaped response (with a throwaway
// token that is never stored) so the endpoint does not reveal which accounts exist.
router.post("/forgot-password", (req, res) => {
  const { username } = req.body;
  if (!username || typeof username !== "string" || !username.trim()) {
    return res.status(400).json({ error: "Username is required" });
  }
  const user = findUserByUsername(username.trim());
  const resetToken = user ? createResetToken(user.id) : randomUUID();
  if (user) {
    console.log(`[password-reset] token for ${user.username}: ${resetToken}`);
  }
  res.json({
    message: FORGOT_PASSWORD_MESSAGE,
    resetToken,
    resetLink: `/reset-password?token=${resetToken}`
  });
});

router.post("/reset-password", (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    return res.status(400).json({ error: "Token and new password are required" });
  }
  const result = validateResetToken(token);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  const user = users.find((u) => u.id === result.record.userId);
  if (!user) {
    return res.status(400).json({ error: "Invalid reset token" });
  }
  user.password = newPassword;
  result.record.used = true;
  res.json({ message: "Password has been reset. You can now log in." });
});

export default router;
