const Activity = require("../models/Activity");
const Issue = require("../models/Issue");
const Project = require("../models/Project");
const AppError = require("../utils/AppError");

// Record a new activity
const recordActivity = async (activityData, session) => {
  const options = session ? { session } : {};

  const [activity] = await Activity.create([activityData], options);

  return activity;
};

// Get Issue Activity History
const getIssueActivities = async ({ issueId, ownerId, page, limit }) => {
  // Find issue and its project
  const issue = await Issue.findById(issueId).select("project").lean();

  let projectId;

  if (issue) {
    projectId = issue.project;
  } else {
    // Find activity history for a deleted issue
    const previousActivity = await Activity.findOne({
      issue: issueId,
    })
      .select("project")
      .lean();

    if (!previousActivity) {
      throw new AppError("Issue not found", 404);
    }

    projectId = previousActivity.project;
  }

  // Verify project ownership
  const ownedProject = await Project.exists({
    _id: projectId,
    owner: ownerId,
  });

  if (!ownedProject) {
    throw new AppError("Issue not found", 404);
  }

  const filter = {
    project: projectId,
    issue: issueId,
  };

  const skip = (page - 1) * limit;

  const [activities, totalItems] = await Promise.all([
    Activity.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("actor", "name")
      .lean(),

    Activity.countDocuments(filter),
  ]);

  return {
    activities: activities.map((activity) => ({
      id: activity._id,
      action: activity.action,
      details: activity.details,
      actor: activity.actor
        ? {
            id: activity.actor._id,
            name: activity.actor.name,
          }
        : null,
      createdAt: activity.createdAt,
    })),

    pagination: {
      currentPage: page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

module.exports = {
  recordActivity,
  getIssueActivities,
};
