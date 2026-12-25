const express = require("express");

const { register } = require("../controllers/auth.controller");
const validate = require("../middleware/validate");
const { registerSchema } = require("../validators/auth.validator");

const router = express.Router();

// Register new user
router.post("/register", validate(registerSchema), register);

module.exports = router;
