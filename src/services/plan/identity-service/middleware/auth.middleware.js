const { verifyAccessToken } = require("../utils/jwt");
const userModel = require("../models/user.model");
const { ROLE_PERMISSIONS } = require("../models/access.model");

// Validate JWT access token
exports.validateToken = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ error: "Missing authorization header" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    const user = await userModel.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({ error: "Invalid token user" });
    }

    req.user = user; // attach user to request
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

exports.validateRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Missing user context" });
    }

    if (req.user.role !== requiredRole) {
      return res.status(403).json({ error: "Insufficient role" });
    }

    next();
  };
};

exports.validatePermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Missing user context" });
    }

    const permissions = ROLE_PERMISSIONS[req.user.role] || [];

    if (!permissions.includes(requiredPermission)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
};
