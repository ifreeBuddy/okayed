import { z } from "zod";

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const presignRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(ALLOWED_MIME_TYPES),
  fileSize: z.number().int().positive().max(MAX_FILE_SIZE_BYTES, {
    message: "File size must be 20 MB or smaller",
  }),
});

export const createDeliverableSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  lockDownload: z.boolean().default(true),
  creatorNote: z.string().trim().max(2000).nullable().optional(),
  noteVisibility: z.enum(["private", "shared"]).default("private"),
  fileKey: z.string().trim().min(1),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(ALLOWED_MIME_TYPES),
  fileSize: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
});

export const updateDeliverableNoteSchema = z.object({
  creatorNote: z.string().trim().max(2000).nullable(),
  noteVisibility: z.enum(["private", "shared"]),
});

export const createVersionSchema = z.object({
  fileKey: z.string().trim().min(1),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(ALLOWED_MIME_TYPES),
  fileSize: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
});

export const createCommentSchema = z.object({
  action: z.literal("comment"),
  versionId: z.string().uuid(),
  authorName: z.string().trim().min(1, "Name is required").max(80),
  body: z.string().trim().min(1, "Comment cannot be empty").max(2000),
  xPos: z.number().min(0).max(100).nullable().optional(),
  yPos: z.number().min(0).max(100).nullable().optional(),
  videoTimestamp: z.number().min(0).nullable().optional(),
});

export const approveDeliverableSchema = z.object({
  action: z.literal("approve"),
  approverName: z.string().trim().min(1, "Approver name is required").max(80),
});

export const reviewActionSchema = z.discriminatedUnion("action", [
  createCommentSchema,
  approveDeliverableSchema,
]);
