const userModel = require("../models/user.model");
const { hashPassword, comparePassword } = require("../utils/hash");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
} = require("../utils/jwt");

// POST /auth/register
exports.register = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const password_hash = await hashPassword(password);
    const user = await userModel.createUser(email, password_hash, role || "viewer");

    res.json({
      message: "User registered",
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: "Registration failed", details: err.message });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await comparePassword(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken
    });
  } catch (err) {
    res.status(500).json({ error: "Login failed", details: err.message });
  }
};

// POST /auth/refresh
exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await userModel.findById(decoded.sub);

    if (!user) return res.status(401).json({ error: "Invalid refresh token" });

    const newAccessToken = generateAccessToken(user);

    res.json({
      message: "Token refreshed",
      accessToken: newAccessToken
    });
  } catch (err) {
    res.status(401).json({ error: "Invalid refresh token" });
  }
};

// GET /auth/me
exports.me = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    const user = await userModel.findById(decoded.sub);

    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      email_verified: user.email_verified || false
    });
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

// POST /auth/forgot-password
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    const user = await userModel.findByEmail(email);
    if (!user) return res.json({ message: "If the email exists, a reset link has been sent" });

    const crypto = require("crypto");
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    await userModel.createResetToken(user.id, token, expiresAt);

    // In production, send email here. For now, return token in response.
    res.json({
      message: "Reset token generated",
      reset_token: token, // In production, this would be sent via email only
      expires_at: expiresAt,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to process request", details: err.message });
  }
};

// POST /auth/reset-password
exports.resetPassword = async (req, res) => {
  const { token, new_password } = req.body;
  if (!token || !new_password) return res.status(400).json({ error: "Token and new_password are required" });

  try {
    const resetToken = await userModel.findResetToken(token);
    if (!resetToken) return res.status(400).json({ error: "Invalid or expired reset token" });

    const password_hash = await hashPassword(new_password);
    await userModel.updatePassword(resetToken.user_id, password_hash);
    await userModel.markResetTokenUsed(resetToken.id);

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ error: "Failed to reset password", details: err.message });
  }
};

// POST /auth/send-verification
exports.sendVerification = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = verifyAccessToken(token);
    const user = await userModel.findById(decoded.sub);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.email_verified) return res.json({ message: "Email already verified" });

    const crypto = require("crypto");
    const vToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 86400000); // 24 hours

    await userModel.createVerificationToken(user.id, vToken, expiresAt);

    res.json({
      message: "Verification token generated",
      verification_token: vToken,
      expires_at: expiresAt,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate verification token", details: err.message });
  }
};

// POST /auth/verify-email
exports.verifyEmail = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Token is required" });

  try {
    const vToken = await userModel.findVerificationToken(token);
    if (!vToken) return res.status(400).json({ error: "Invalid or expired verification token" });

    await userModel.verifyEmail(vToken.user_id);
    await userModel.markVerificationTokenUsed(vToken.id);

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to verify email", details: err.message });
  }
};
