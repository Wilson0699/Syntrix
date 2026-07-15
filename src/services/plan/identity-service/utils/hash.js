const bcrypt = require("bcryptjs");

// Hash a plain password
exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Compare plain password with stored hash
exports.comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};
