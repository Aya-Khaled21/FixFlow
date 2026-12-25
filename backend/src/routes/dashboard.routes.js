const express = require("express");

const { getDashboardSummary } = require("../controllers/dashboard.controller");

const authenticate = require("../middleware/authenticate");

const router = express.Router();

// Protected dashboard endpoint
router.get("/summary", authenticate, getDashboardSummary);

module.exports = router;
