const { z } = require("zod");

// Reusable project fields
const projectNameSchema = z
  .string()
  .trim()
  .min(2, "Project name must be at least 2 characters")
  .max(80, "Project name cannot exceed 80 characters");

const projectDescriptionSchema = z
  .string()
  .trim()
  .max(1000, "Description cannot exceed 1000 characters");

// Create Project
const createProjectSchema = z.object({
  body: z.object({
    name: projectNameSchema,
    description: projectDescriptionSchema.optional(),
  }),
});

// Update Project
const updateProjectSchema = z.object({
  params: z.object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID"),
  }),

  body: z
    .object({
      name: projectNameSchema.optional(),
      description: projectDescriptionSchema.optional(),
    })
    .refine(
      (data) => data.name !== undefined || data.description !== undefined,
      {
        message: "At least one field must be provided",
      },
    ),
});

// Get Single Project
const projectIdSchema = z.object({
  params: z.object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID"),
  }),
});

// Get All Projects
const getProjectsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    search: z.string().trim().max(100).optional(),

    sortBy: z.enum(["createdAt", "name"]).default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  }),
});

module.exports = {
  createProjectSchema,
  updateProjectSchema,
  projectIdSchema,
  getProjectsSchema,
};
