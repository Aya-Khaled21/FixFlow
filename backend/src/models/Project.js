const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [2, "Project name must be at least 2 characters"],
      maxlength: [80, "Project name cannot exceed 80 characters"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Project owner is required"],
      immutable: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Compound Index
projectSchema.index({
  owner: 1,
  createdAt: -1,
});

// Create Project Model
const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
