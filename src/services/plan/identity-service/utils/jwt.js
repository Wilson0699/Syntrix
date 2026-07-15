const jwt = require("jsonwebtoken");

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || "syntrix-access-secret";
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || "syntrix-refresh-secret";

// Issue short-lived access token
exports.generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role
    },
    ACCESS_SECRET,
    { expiresIn: "15m" }
  );
};

// Issue long-lived refresh token
exports.generateRefreshToken = (user) => {
  return jwt.sign(
    {
      sub: user.id
    },
    REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

// Verify access token
exports.verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_SECRET);
};

// Verify refresh token
exports.verifyRefreshToken = (token) => {
  return jwt.verify(token, REFRESH_SECRET);
};
