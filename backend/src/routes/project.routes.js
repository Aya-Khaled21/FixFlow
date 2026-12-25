const express = require("express");

const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} = require("../controllers/project.controller");

const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");

const {
  createProjectSchema,
  updateProjectSchema,
  projectIdSchema,
  getProjectsSchema,
} = require("../validators/project.validator");

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

// GET /api/v1/projects
// POST /api/v1/projects
router
  .route("/")
  .get(validate(getProjectsSchema), getProjects)
  .post(validate(createProjectSchema), createProject);

// GET /api/v1/projects/:projectId
// PATCH /api/v1/projects/:projectId
// DELETE /api/v1/projects/:projectId
router
  .route("/:projectId")
  .get(validate(projectIdSchema), getProject)
  .patch(validate(updateProjectSchema), updateProject)
  .delete(validate(projectIdSchema), deleteProject);

module.exports = router;
