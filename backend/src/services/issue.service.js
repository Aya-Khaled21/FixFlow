const Issue = require("../models/Issue");
const Project = require("../models/Project");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");
const { isDeepStrictEqual } = require("node:util");

const { recordActivity } = require("./activity.service");

const Comment = require("../models/Comment");

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Verify Project Ownership
const verifyProjectOwnership = async (projectId, ownerId, session) => {
  let query = Project.exists({
    _id: projectId,
    owner: ownerId,
  });

  if (session) {
    query = query.session(session);
  }

  const project = await query;

  if (!project) {
    throw new AppError("Project not found", 404);
  }
};

// Find an Issue belonging to an owned Project
const findOwnedIssue = async (issueId, ownerId, session) => {
  let query = Issue.findById(issueId);

  if (session) {
    query = query.session(session);
  }

  const issue = await query;

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  await verifyProjectOwnership(issue.project, ownerId, session);

  return issue;
};

// Create Issue

const createIssue = async ({ projectId, ownerId, data }) => {
  const session = await mongoose.startSession();

  let createdIssue;

  try {
    await session.withTransaction(async () => {
      // Verify project ownership
      await verifyProjectOwnership(projectId, ownerId, session);

      // Create the issue
      const [issue] = await Issue.create(
        [
          {
            ...data,
            project: projectId,
          },
        ],
        { session },
      );

      // Record issue creation activity
      await recordActivity(
        {
          project: projectId,
          issue: issue._id,
          actor: ownerId,
          action: "issue.created",
          details: {
            title: issue.title,
            type: issue.type,
            priority: issue.priority,
            status: issue.status,
          },
        },
        session,
      );

      createdIssue = issue;
    });

    return createdIssue;
  } finally {
    await session.endSession();
  }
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

const normalizeValue = (value) => {
  if (value && typeof value.toObject === "function") {
    return value.toObject();
  }

  return value;
};

const getIssueChanges = (currentIssue, updates) => {
  const changes = {};

  for (const [field, newValue] of Object.entries(updates)) {
    const oldValue = normalizeValue(currentIssue.get(field));
    const normalizedNewValue = normalizeValue(newValue);

    if (!isDeepStrictEqual(oldValue, normalizedNewValue)) {
      changes[field] = {
        from: oldValue ?? null,
        to: normalizedNewValue ?? null,
      };
    }
  }

  // Capture automatic removal of old bug details
  if (
    currentIssue.type === "bug" &&
    updates.type !== undefined &&
    updates.type !== "bug" &&
    currentIssue.bugDetails
  ) {
    changes.bugDetails = {
      from: normalizeValue(currentIssue.bugDetails),
      to: null,
    };
  }

  return changes;
};

// Update Issue

const updateIssue = async ({ issueId, ownerId, updates }) => {
  const session = await mongoose.startSession();

  let updatedIssue;

  try {
    await session.withTransaction(async () => {
      const currentIssue = await findOwnedIssue(issueId, ownerId, session);

      const resultingType = updates.type ?? currentIssue.type;

      if (resultingType !== "bug" && updates.bugDetails !== undefined) {
        throw new AppError("Bug details can only be added to Bug issues", 400);
      }

      const changes = getIssueChanges(currentIssue, updates);

      const updateOperation = {
        $set: updates,
      };

      // Remove old bug details when changing issue type
      if (resultingType !== "bug") {
        updateOperation.$unset = {
          bugDetails: 1,
        };
      }

      updatedIssue = await Issue.findOneAndUpdate(
        {
          _id: issueId,
          project: currentIssue.project,
        },
        updateOperation,
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!updatedIssue) {
        throw new AppError("Issue not found", 404);
      }

      // Record activity only when actual changes occur
      if (Object.keys(changes).length > 0) {
        await recordActivity(
          {
            project: currentIssue.project,
            issue: currentIssue._id,
            actor: ownerId,
            action: "issue.updated",
            details: {
              changes,
            },
          },
          session,
        );
      }
    });

    return updatedIssue;
  } finally {
    await session.endSession();
  }
};

// Update Issue Status

const updateIssueStatus = async ({ issueId, ownerId, status }) => {
  const session = await mongoose.startSession();

  let updatedIssue;

  try {
    await session.withTransaction(async () => {
      const currentIssue = await findOwnedIssue(issueId, ownerId, session);

      const oldStatus = currentIssue.status;

      updatedIssue = await Issue.findOneAndUpdate(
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
          session,
        },
      );

      if (!updatedIssue) {
        throw new AppError("Issue not found", 404);
      }

      // Avoid recording unchanged status
      if (oldStatus !== status) {
        await recordActivity(
          {
            project: currentIssue.project,
            issue: currentIssue._id,
            actor: ownerId,
            action: "issue.status_changed",
            details: {
              oldStatus,
              newStatus: status,
            },
          },
          session,
        );
      }
    });

    return updatedIssue;
  } finally {
    await session.endSession();
  }
};

// Delete Issue

const deleteIssue = async ({ issueId, ownerId }) => {
  const session = await mongoose.startSession();

  let deletedIssue;

  try {
    await session.withTransaction(async () => {
      // Verify ownership and get the issue
      const currentIssue = await findOwnedIssue(issueId, ownerId, session);

      // Record deletion activity
      await recordActivity(
        {
          project: currentIssue.project,
          issue: currentIssue._id,
          actor: ownerId,
          action: "issue.deleted",
          details: {
            title: currentIssue.title,
            type: currentIssue.type,
            priority: currentIssue.priority,
            status: currentIssue.status,
          },
        },
        session,
      );

      // Delete all comments associated with the issue
      await Comment.deleteMany({ issue: currentIssue._id }, { session });

      // Delete the issue
      const result = await Issue.deleteOne(
        {
          _id: issueId,
          project: currentIssue.project,
        },
        { session },
      );

      if (result.deletedCount !== 1) {
        throw new AppError("Issue not found", 404);
      }

      deletedIssue = currentIssue;
    });

    return deletedIssue;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
};
