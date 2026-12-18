import { z } from "zod";

const tagsInput = z.string().max(400).transform((value) =>
  value.split(",").map((tag) => tag.trim()).filter(Boolean),
).pipe(z.array(z.string().min(1).max(30)).max(10));

export const noteInputSchema = z.object({
  content: z.string().trim().min(1).max(1000),
  tags: tagsInput,
  locale: z.enum(["en", "id"]),
});

export const updateNoteSchema = noteInputSchema.extend({
  id: z.string().min(1).max(36),
});

export const deleteNoteSchema = z.object({
  id: z.string().min(1).max(36),
  locale: z.enum(["en", "id"]),
});

export const storedTagsSchema = z.array(z.string().min(1).max(30)).max(10);
