const mongoose = require("mongoose");

// Bug Details Subdocument
const bugDetailsSchema = new mongoose.Schema(
  {
    stepsToReproduce: {
      type: String,
      trim: true,
      maxlength: [3000, "Steps to reproduce cannot exceed 3000 characters"],
    },

    expectedBehavior: {
      type: String,
      trim: true,
      maxlength: [2000, "Expected behavior cannot exceed 2000 characters"],
    },

    actualBehavior: {
      type: String,
      trim: true,
      maxlength: [2000, "Actual behavior cannot exceed 2000 characters"],
    },

    environment: {
      type: String,
      trim: true,
      maxlength: [200, "Environment cannot exceed 200 characters"],
    },
  },
  {
    _id: false,
  },
);

// Issue Schema
const issueSchema = new mongoose.Schema(
  {
    // Associated Project
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project reference is required"],
      immutable: true,
    },

    // Issue Title
    title: {
      type: String,
      required: [true, "Issue title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },

    // Issue Description
    description: {
      type: String,
      required: [true, "Issue description is required"],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },

    // Issue Type
    type: {
      type: String,
      enum: {
        values: ["bug", "feature", "task"],
        message: "Invalid issue type",
      },
      required: true,
    },

    // Issue Priority
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high", "critical"],
        message: "Invalid issue priority",
      },
      required: true,
      default: "medium",
    },

    // Issue Status
    status: {
      type: String,
      enum: {
        values: ["todo", "in_progress", "in_review", "done"],
        message: "Invalid issue status",
      },
      required: true,
      default: "todo",
    },

    // Optional Due Date
    dueDate: {
      type: Date,
      default: null,
    },

    // Bug-specific information
    bugDetails: {
      type: bugDetailsSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Database Indexes
issueSchema.index({
  project: 1,
  createdAt: -1,
});

issueSchema.index({
  project: 1,
  status: 1,
});

issueSchema.index({
  project: 1,
  priority: 1,
});

issueSchema.index({
  project: 1,
  type: 1,
});

// Text Search Index
issueSchema.index({
  title: "text",
  description: "text",
});

// Create Issue Model
const Issue = mongoose.model("Issue", issueSchema);

module.exports = Issue;
