const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const commentContentSchema = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty")
  .max(2000, "Comment cannot exceed 2000 characters");

// Create a comment
const createCommentSchema = z.object({
  params: z.object({
    issueId: objectIdSchema,
  }),

  body: z
    .object({
      content: commentContentSchema,
    })
    .strict(),
});

// Get comments for an issue
const getCommentsSchema = z.object({
  params: z.object({
    issueId: objectIdSchema,
  }),

  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

// Update a comment
const updateCommentSchema = z.object({
  params: z.object({
    commentId: objectIdSchema,
  }),

  body: z
    .object({
      content: commentContentSchema,
    })
    .strict(),
});

// Delete a comment
const deleteCommentSchema = z.object({
  params: z.object({
    commentId: objectIdSchema,
  }),
});

module.exports = {
  createCommentSchema,
  getCommentsSchema,
  updateCommentSchema,
  deleteCommentSchema,
};
