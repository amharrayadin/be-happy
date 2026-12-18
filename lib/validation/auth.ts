import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128).refine((value) => new TextEncoder().encode(value).length <= 72),
  locale: z.enum(["en", "id"]).default("en"),
});

export const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const emailTokenSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  token: z.string().min(20).max(128),
});

export const passwordResetSchema = emailTokenSchema.extend({
  password: z.string().min(12).max(128).refine((value) => new TextEncoder().encode(value).length <= 72),
});
