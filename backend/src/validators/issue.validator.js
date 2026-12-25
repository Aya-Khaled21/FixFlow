const { z } = require("zod");

// Reusable ObjectId validation
const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

// Issue fields
const titleSchema = z
  .string()
  .trim()
  .min(2, "Title must be at least 2 characters")
  .max(120, "Title cannot exceed 120 characters");

const descriptionSchema = z
  .string()
  .trim()
  .min(1, "Description is required")
  .max(5000, "Description cannot exceed 5000 characters");

// Enums
const issueTypeSchema = z.enum(["bug", "feature", "task"]);

const prioritySchema = z.enum(["low", "medium", "high", "critical"]);

const statusSchema = z.enum(["todo", "in_progress", "in_review", "done"]);

// Optional Due Date
const dueDateSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid due date")
  .transform((value) => new Date(value))
  .nullable()
  .optional();

// Bug Details
const bugDetailsSchema = z.object({
  stepsToReproduce: z.string().trim().max(3000).optional(),

  expectedBehavior: z.string().trim().max(2000).optional(),

  actualBehavior: z.string().trim().max(2000).optional(),

  environment: z.string().trim().max(200).optional(),
});

// Create Issue
const createIssueSchema = z.object({
  params: z.object({
    projectId: objectIdSchema,
  }),

  body: z
    .object({
      title: titleSchema,
      description: descriptionSchema,
      type: issueTypeSchema,

      priority: prioritySchema.optional(),

      status: statusSchema.optional(),

      dueDate: dueDateSchema,

      bugDetails: bugDetailsSchema.optional(),
    })
    .refine((data) => data.type === "bug" || data.bugDetails === undefined, {
      message: "Bug details can only be provided for Bug issues",
      path: ["bugDetails"],
    }),
});

// Update Issue
const updateIssueSchema = z.object({
  params: z.object({
    issueId: objectIdSchema,
  }),

  body: z
    .object({
      title: titleSchema.optional(),

      description: descriptionSchema.optional(),

      type: issueTypeSchema.optional(),

      priority: prioritySchema.optional(),

      status: statusSchema.optional(),

      dueDate: dueDateSchema,

      bugDetails: bugDetailsSchema.optional(),
    })
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      {
        message: "At least one field must be provided",
      },
    )
    .refine(
      (data) =>
        data.type === undefined ||
        data.type === "bug" ||
        data.bugDetails === undefined,
      {
        message: "Bug details can only be provided for Bug issues",
        path: ["bugDetails"],
      },
    ),
});

// Update Issue Status
const updateIssueStatusSchema = z.object({
  params: z.object({
    issueId: objectIdSchema,
  }),

  body: z.object({
    status: statusSchema,
  }),
});

// Get Single Issue
const issueIdSchema = z.object({
  params: z.object({
    issueId: objectIdSchema,
  }),
});

// Get Issues with Search, Filters, Sorting and Pagination
const getIssuesSchema = z.object({
  params: z.object({
    projectId: objectIdSchema,
  }),

  query: z.object({
    search: z.string().trim().max(100).optional(),

    type: issueTypeSchema.optional(),

    priority: prioritySchema.optional(),

    status: statusSchema.optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    sortBy: z
      .enum(["createdAt", "updatedAt", "title", "priority"])
      .default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  }),
});

module.exports = {
  createIssueSchema,
  updateIssueSchema,
  updateIssueStatusSchema,
  issueIdSchema,
  getIssuesSchema,
};
