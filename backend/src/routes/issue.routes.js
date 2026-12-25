const express = require("express");

const {
  createIssue,
  getIssues,
  getIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
} = require("../controllers/issue.controller");

const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");

const {
  createIssueSchema,
  updateIssueSchema,
  updateIssueStatusSchema,
  issueIdSchema,
  getIssuesSchema,
} = require("../validators/issue.validator");

const router = express.Router();

// Create and Get Project Issues
router
  .route("/projects/:projectId/issues")
  .get(authenticate, validate(getIssuesSchema), getIssues)
  .post(authenticate, validate(createIssueSchema), createIssue);

// Update Issue Status
router.patch(
  "/issues/:issueId/status",
  authenticate,
  validate(updateIssueStatusSchema),
  updateIssueStatus,
);

// Get, Update and Delete Single Issue
router
  .route("/issues/:issueId")
  .get(authenticate, validate(issueIdSchema), getIssue)
  .patch(authenticate, validate(updateIssueSchema), updateIssue)
  .delete(authenticate, validate(issueIdSchema), deleteIssue);

module.exports = router;
