const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    // Related Issue
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
      required: [true, "Issue reference is required"],
      immutable: true,
    },

    // Comment Author
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Comment author is required"],
      immutable: true,
    },

    // Comment Content
    content: {
      type: String,
      required: [true, "Comment content is required"],
      trim: true,
      minlength: [1, "Comment cannot be empty"],
      maxlength: [2000, "Comment cannot exceed 2000 characters"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Retrieve comments for an issue in chronological order
commentSchema.index({
  issue: 1,
  createdAt: 1,
});

const Comment = mongoose.model("Comment", commentSchema);

module.exports = Comment;
