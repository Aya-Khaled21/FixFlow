const mongoose = require("mongoose");
const Project = require("../models/Project");
const Issue = require("../models/Issue");
const AppError = require("../utils/AppError");

const getDashboardSummary = async (ownerId) => {
  if (!mongoose.isValidObjectId(ownerId)) {
    throw new AppError("Invalid user identity", 401);
  }

  const ownerObjectId = new mongoose.Types.ObjectId(ownerId);

  const pipeline = [
    // Get only projects owned by the current user
    {
      $match: {
        owner: ownerObjectId,
      },
    },

    // Join projects with their associated issues
    {
      $lookup: {
        from: Issue.collection.name,
        localField: "_id",
        foreignField: "project",
        as: "issues",
      },
    },

    // Keep projects even when they have no issues
    {
      $unwind: {
        path: "$issues",
        preserveNullAndEmptyArrays: true,
      },
    },

    // Calculate all dashboard statistics
    {
      $facet: {
        // Count unique projects
        projectCount: [
          {
            $group: {
              _id: "$_id",
            },
          },
          {
            $count: "totalProjects",
          },
        ],

        // Overall issue statistics
        overview: [
          {
            $match: {
              "issues._id": { $exists: true },
            },
          },
          {
            $group: {
              _id: null,

              totalIssues: {
                $sum: 1,
              },

              completedIssues: {
                $sum: {
                  $cond: [{ $eq: ["$issues.status", "done"] }, 1, 0],
                },
              },

              pendingIssues: {
                $sum: {
                  $cond: [{ $ne: ["$issues.status", "done"] }, 1, 0],
                },
              },
            },
          },
        ],

        // Group issues by status
        issuesByStatus: [
          {
            $match: {
              "issues._id": { $exists: true },
            },
          },
          {
            $group: {
              _id: "$issues.status",
              count: { $sum: 1 },
            },
          },
        ],

        // Group issues by priority
        issuesByPriority: [
          {
            $match: {
              "issues._id": { $exists: true },
            },
          },
          {
            $group: {
              _id: "$issues.priority",
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ];

  const [result = {}] = await Project.aggregate(pipeline);

  const overview = result.overview?.[0] || {};

  // Initialize counts with zero values
  const initializeCounts = (keys, records) => {
    const counts = Object.fromEntries(keys.map((key) => [key, 0]));

    for (const record of records || []) {
      if (Object.hasOwn(counts, record._id)) {
        counts[record._id] = record.count;
      }
    }

    return counts;
  };

  const issuesByStatus = initializeCounts(
    ["todo", "in_progress", "in_review", "done"],
    result.issuesByStatus,
  );

  const issuesByPriority = initializeCounts(
    ["low", "medium", "high", "critical"],
    result.issuesByPriority,
  );

  return {
    totalProjects: result.projectCount?.[0]?.totalProjects ?? 0,

    totalIssues: overview.totalIssues ?? 0,

    completedIssues: overview.completedIssues ?? 0,

    pendingIssues: overview.pendingIssues ?? 0,

    issuesByStatus,

    issuesByPriority,
  };
};

module.exports = {
  getDashboardSummary,
};
