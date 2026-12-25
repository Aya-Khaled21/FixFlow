const { registerUser, loginUser } = require("../services/auth.service");

const User = require("../models/User");
const AppError = require("../utils/AppError");

const generateToken = require("../utils/generateToken");
const authCookieOptions = require("../utils/authCookie");

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated.body;

    const user = await registerUser({
      name,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;

    const user = await loginUser({
      email,
      password,
    });

    const token = generateToken(user._id);

    res.cookie("accessToken", token, authCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "name email createdAt",
    );

    if (!user) {
      throw new AppError("User account not found", 401);
    }

    return res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
