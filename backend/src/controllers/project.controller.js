const projectService = require("../services/project.service");

// Create Project
const createProject = async (req, res, next) => {
  try {
    const { name, description = "" } = req.validated.body;

    const project = await projectService.createProject({
      name,
      description,
      ownerId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: {
        project,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get All Projects
const getProjects = async (req, res, next) => {
  try {
    const result = await projectService.getProjects({
      ...req.validated.query,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Projects retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Project
const getProject = async (req, res, next) => {
  try {
    const project = await projectService.getProjectById({
      projectId: req.validated.params.projectId,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Project retrieved successfully",
      data: {
        project,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update Project
const updateProject = async (req, res, next) => {
  try {
    const project = await projectService.updateProject({
      projectId: req.validated.params.projectId,
      ownerId: req.user.id,
      updates: req.validated.body,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: {
        project,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Delete Project
const deleteProject = async (req, res, next) => {
  try {
    await projectService.deleteProject({
      projectId: req.validated.params.projectId,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
};
