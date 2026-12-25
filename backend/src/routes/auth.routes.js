const express = require("express");

const {
  register,
  login,
  getMe,
  logout,
} = require("../controllers/auth.controller");

const validate = require("../middleware/validate");

const { registerSchema, loginSchema } = require("../validators/auth.validator");

const authenticate = require("../middleware/authenticate");

const router = express.Router();

// Register
router.post("/register", validate(registerSchema), register);

// Login
router.post("/login", validate(loginSchema), login);

// Get Current User (Protected Route)
router.get("/me", authenticate, getMe);

router.post("/logout", logout);

module.exports = router;
