const User = require("../models/User");
const AppError = require("../utils/AppError");

const registerUser = async ({ name, email, password }) => {
  // Check if email already exists
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  // Create new user
  const user = new User({
    name,
    email,
    password,
  });

  try {
    await user.save();
  } catch (error) {
    // Handle duplicate email race conditions
    if (error.code === 11000) {
      throw new AppError("An account with this email already exists", 409);
    }

    throw error;
  }

  return user;
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser,
};
