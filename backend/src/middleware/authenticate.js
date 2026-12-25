const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

const authenticate = (req, res, next) => {
  const token = req.cookies?.accessToken;

  // Check if token exists
  if (!token) {
    return next(new AppError("Authentication required", 401));
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  try {
    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validate token payload
    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string"
    ) {
      return next(new AppError("Invalid authentication token", 401));
    }

    // Attach authenticated user identity to request
    req.user = {
      id: decoded.sub,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError("Invalid or expired authentication token", 401));
    }

    next(error);
  }
};

module.exports = authenticate;
