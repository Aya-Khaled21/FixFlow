const Project = require("../models/Project");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");
const Issue = require("../models/Issue");

// Escape special regex characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create Project
const createProject = async ({ name, description, ownerId }) => {
  const project = await Project.create({
    name,
    description,
    owner: ownerId,
  });

  return project;
};

// Get All Projects with Search, Sorting and Pagination
const getProjects = async ({
  ownerId,
  page,
  limit,
  search,
  sortBy,
  sortOrder,
}) => {
  const filter = {
    owner: ownerId,
  };

  // Search by project name
  if (search) {
    filter.name = {
      $regex: escapeRegex(search),
      $options: "i",
    };
  }

  // Sorting configuration
  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const skip = (page - 1) * limit;

  // Fetch projects and total count in parallel
  const [projects, totalItems] = await Promise.all([
    Project.find(filter).sort(sort).skip(skip).limit(limit),

    Project.countDocuments(filter),
  ]);

  return {
    projects,
    pagination: {
      currentPage: page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

// Get Single Project
const getProjectById = async ({ projectId, ownerId }) => {
  const project = await Project.findOne({
    _id: projectId,
    owner: ownerId,
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return project;
};

// Update Project
const updateProject = async ({ projectId, ownerId, updates }) => {
  const project = await Project.findOneAndUpdate(
    {
      _id: projectId,
      owner: ownerId,
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return project;
};

// Delete Project

const deleteProject = async ({ projectId, ownerId }) => {
  const session = await mongoose.startSession();

  let deletedProject;

  try {
    await session.withTransaction(async () => {
      // Verify ownership and delete the project
      deletedProject = await Project.findOneAndDelete({
        _id: projectId,
        owner: ownerId,
      }).session(session);

      if (!deletedProject) {
        throw new AppError("Project not found", 404);
      }

      // Delete all associated issues
      await Issue.deleteMany({
        project: deletedProject._id,
      }).session(session);
    });

    return deletedProject;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
