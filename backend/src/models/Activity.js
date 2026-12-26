const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      immutable: true,
    },

    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
      default: null,
    },

    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    action: {
      type: String,
      enum: [
        "project.created",
        "project.updated",
        "issue.created",
        "issue.updated",
        "issue.status_changed",
        "issue.deleted",
        "comment.created",
        "comment.updated",
        "comment.deleted",
      ],
      required: true,
    },

    details: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
    versionKey: false,
  },
);

// Project Activity Timeline Index
activitySchema.index({
  project: 1,
  createdAt: -1,
});

// Issue Activity Timeline Index
activitySchema.index({
  issue: 1,
  createdAt: -1,
});

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
