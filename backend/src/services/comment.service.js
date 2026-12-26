const mongoose = require("mongoose");

const Comment = require("../models/Comment");
const Issue = require("../models/Issue");
const Project = require("../models/Project");
const AppError = require("../utils/AppError");

const { recordActivity } = require("./activity.service");

// Verify Issue and Project Ownership
const findOwnedIssue = async (issueId, ownerId, session) => {
  let issueQuery = Issue.findById(issueId).select("_id project");

  if (session) {
    issueQuery = issueQuery.session(session);
  }

  const issue = await issueQuery;

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  let projectQuery = Project.exists({
    _id: issue.project,
    owner: ownerId,
  });

  if (session) {
    projectQuery = projectQuery.session(session);
  }

  const project = await projectQuery;

  if (!project) {
    throw new AppError("Issue not found", 404);
  }

  return issue;
};

// Create Comment
const createComment = async ({ issueId, ownerId, content }) => {
  const session = await mongoose.startSession();

  let createdComment;

  try {
    await session.withTransaction(async () => {
      const issue = await findOwnedIssue(issueId, ownerId, session);

      const [comment] = await Comment.create(
        [
          {
            issue: issue._id,
            user: ownerId,
            content,
          },
        ],
        { session },
      );

      await recordActivity(
        {
          project: issue.project,
          issue: issue._id,
          actor: ownerId,
          action: "comment.created",
          details: {
            commentId: comment._id,
            content: comment.content,
          },
        },
        session,
      );

      createdComment = comment;
    });

    return createdComment;
  } finally {
    await session.endSession();
  }
};

// Get Comments
const getComments = async ({ issueId, ownerId, page, limit }) => {
  const issue = await findOwnedIssue(issueId, ownerId);

  const filter = {
    issue: issue._id,
    user: ownerId,
  };

  const skip = (page - 1) * limit;

  const [comments, totalItems] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name")
      .lean(),

    Comment.countDocuments(filter),
  ]);

  return {
    comments: comments.map((comment) => ({
      id: comment._id,
      content: comment.content,
      author: comment.user
        ? {
            id: comment.user._id,
            name: comment.user.name,
          }
        : null,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    })),

    pagination: {
      currentPage: page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

// Update Comment
const updateComment = async ({ commentId, ownerId, content }) => {
  const session = await mongoose.startSession();

  let updatedComment;

  try {
    await session.withTransaction(async () => {
      const currentComment = await Comment.findOne({
        _id: commentId,
        user: ownerId,
      }).session(session);

      if (!currentComment) {
        throw new AppError("Comment not found", 404);
      }

      const issue = await findOwnedIssue(
        currentComment.issue,
        ownerId,
        session,
      );

      // Avoid unnecessary updates and activity records
      if (currentComment.content === content) {
        updatedComment = currentComment;
        return;
      }

      updatedComment = await Comment.findOneAndUpdate(
        {
          _id: commentId,
          user: ownerId,
          issue: issue._id,
        },
        {
          $set: { content },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!updatedComment) {
        throw new AppError("Comment not found", 404);
      }

      await recordActivity(
        {
          project: issue.project,
          issue: issue._id,
          actor: ownerId,
          action: "comment.updated",
          details: {
            commentId: currentComment._id,
            changes: {
              content: {
                from: currentComment.content,
                to: updatedComment.content,
              },
            },
          },
        },
        session,
      );
    });

    return updatedComment;
  } finally {
    await session.endSession();
  }
};

// Delete Comment
const deleteComment = async ({ commentId, ownerId }) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const comment = await Comment.findOne({
        _id: commentId,
        user: ownerId,
      }).session(session);

      if (!comment) {
        throw new AppError("Comment not found", 404);
      }

      const issue = await findOwnedIssue(comment.issue, ownerId, session);

      // Record deletion before removing comment
      await recordActivity(
        {
          project: issue.project,
          issue: issue._id,
          actor: ownerId,
          action: "comment.deleted",
          details: {
            commentId: comment._id,
            content: comment.content,
          },
        },
        session,
      );

      const result = await Comment.deleteOne(
        {
          _id: commentId,
          user: ownerId,
        },
        { session },
      );

      if (result.deletedCount !== 1) {
        throw new AppError("Comment not found", 404);
      }
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
};
