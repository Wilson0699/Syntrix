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
      role: user.role
    });
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
