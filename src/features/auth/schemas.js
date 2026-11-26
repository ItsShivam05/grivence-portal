import { z } from "zod";

// Normalise first, then validate the format.
const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

// Schemas are shared by the client (instant feedback) and the server (source of truth).
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    email: emailField,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[0-9]/, "Password must contain a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
