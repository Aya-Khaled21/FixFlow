const { z } = require("zod");

const getIssueActivitiesSchema = z.object({
  params: z.object({
    issueId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid issue ID"),
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

module.exports = {
  getIssueActivitiesSchema,
};
