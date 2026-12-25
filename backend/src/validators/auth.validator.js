const { z } = require("zod");

const registerSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name cannot exceed 50 characters"),

      email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please provide a valid email address"),

      password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .refine(
          (value) => Buffer.byteLength(value, "utf8") <= 72,
          "Password cannot exceed 72 bytes",
        ),

      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please provide a valid email address"),

    password: z.string().min(1, "Password is required"),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
};
