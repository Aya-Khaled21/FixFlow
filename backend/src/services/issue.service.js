const Issue = require("../models/Issue");
const Project = require("../models/Project");
const AppError = require("../utils/AppError");

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Verify Project Ownership
const verifyProjectOwnership = async (projectId, ownerId) => {
  const project = await Project.exists({
    _id: projectId,
    owner: ownerId,
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }
};

// Find an Issue belonging to an owned Project
const findOwnedIssue = async (issueId, ownerId) => {
  const issue = await Issue.findById(issueId);

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  await verifyProjectOwnership(issue.project, ownerId);

  return issue;
};

// Create Issue
const createIssue = async ({ projectId, ownerId, data }) => {
  await verifyProjectOwnership(projectId, ownerId);

  const issue = await Issue.create({
    ...data,
    project: projectId,
  });

  return issue;
};

// Get All Project Issues
const getIssues = async ({
  projectId,
  ownerId,
  search,
  type,
  priority,
  status,
  page,
  limit,
  sortBy,
  sortOrder,
}) => {
  await verifyProjectOwnership(projectId, ownerId);

  const filter = {
    project: projectId,
  };

  // Search by title or description
  if (search) {
    const escapedSearch = escapeRegex(search);

    filter.$or = [
      {
        title: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        description: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
    ];
  }

  // Apply filters
  if (type) filter.type = type;
  if (priority) filter.priority = priority;
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const direction = sortOrder === "asc" ? 1 : -1;

  let issuesQuery;

  // Give priority a meaningful order:
  // Critical > High > Medium > Low
  if (sortBy === "priority") {
    issuesQuery = Issue.aggregate([
      { $match: filter },
      {
        $addFields: {
          priorityRank: {
            $switch: {
              branches: [
                {
                  case: { $eq: ["$priority", "critical"] },
                  then: 4,
                },
                {
                  case: { $eq: ["$priority", "high"] },
                  then: 3,
                },
                {
                  case: { $eq: ["$priority", "medium"] },
                  then: 2,
                },
                {
                  case: { $eq: ["$priority", "low"] },
                  then: 1,
                },
              ],
              default: 0,
            },
          },
        },
      },
      {
        $sort: {
          priorityRank: direction,
          createdAt: -1,
          _id: 1,
        },
      },
      { $skip: skip },
      { $limit: limit },
      { $project: { priorityRank: 0 } },
    ]);
  } else {
    const sort = {
      [sortBy]: direction,
      _id: 1,
    };

    issuesQuery = Issue.find(filter).sort(sort).skip(skip).limit(limit);
  }

  const [issues, totalItems] = await Promise.all([
    issuesQuery,
    Issue.countDocuments(filter),
  ]);

  return {
    issues,
    pagination: {
      currentPage: page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

// Get Single Issue
const getIssueById = async ({ issueId, ownerId }) => {
  return findOwnedIssue(issueId, ownerId);
};

// Update Issue
const updateIssue = async ({ issueId, ownerId, updates }) => {
  const currentIssue = await findOwnedIssue(issueId, ownerId);

  const resultingType = updates.type ?? currentIssue.type;

  // Bug details cannot belong to non-bug issues
  if (resultingType !== "bug" && updates.bugDetails !== undefined) {
    throw new AppError("Bug details can only be added to Bug issues", 400);
  }

  const updateOperation = {
    $set: updates,
  };

  // Remove old bug details when changing the issue type
  if (resultingType !== "bug") {
    updateOperation.$unset = {
      bugDetails: 1,
    };
  }

  const updatedIssue = await Issue.findOneAndUpdate(
    {
      _id: issueId,
      project: currentIssue.project,
    },
    updateOperation,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedIssue) {
    throw new AppError("Issue not found", 404);
  }

  return updatedIssue;
};

// Update Issue Status
const updateIssueStatus = async ({ issueId, ownerId, status }) => {
  const currentIssue = await findOwnedIssue(issueId, ownerId);

  const updatedIssue = await Issue.findOneAndUpdate(
    {
      _id: issueId,
      project: currentIssue.project,
    },
    {
      $set: { status },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedIssue) {
    throw new AppError("Issue not found", 404);
  }

  return updatedIssue;
};

// Delete Issue
const deleteIssue = async ({ issueId, ownerId }) => {
  const currentIssue = await findOwnedIssue(issueId, ownerId);

  await Issue.deleteOne({
    _id: issueId,
    project: currentIssue.project,
  });

  return currentIssue;
};

module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
};
