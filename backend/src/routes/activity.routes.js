const express = require("express");

const { getIssueActivities } = require("../controllers/activity.controller");

const authenticate = require("../middleware/authenticate");

const validate = require("../middleware/validate");

const {
  getIssueActivitiesSchema,
} = require("../validators/activity.validator");

const router = express.Router();

router.get(
  "/issues/:issueId/activities",
  authenticate,
  validate(getIssueActivitiesSchema),
  getIssueActivities,
);

module.exports = router;
