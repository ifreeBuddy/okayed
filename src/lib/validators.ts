import { z } from "zod";

export const FREE_MAX_DELIVERABLES = 5;
export const FREE_MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const MAX_FILE_SIZE_BYTES = FREE_MAX_FILE_SIZE_BYTES;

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
  fileSize: z.number().int().positive(),
});

export const createDeliverableSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  lockDownload: z.boolean().default(true),
  creatorNote: z.string().trim().max(2000).nullable().optional(),
  noteVisibility: z.enum(["private", "shared"]).default("private"),
  fileKey: z.string().trim().min(1),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(ALLOWED_MIME_TYPES),
  fileSize: z.number().int().positive(),
});

export const updateDeliverableNoteSchema = z.object({
  creatorNote: z.string().trim().max(2000).nullable(),
  noteVisibility: z.enum(["private", "shared"]),
});

export const createVersionSchema = z.object({
  fileKey: z.string().trim().min(1),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(ALLOWED_MIME_TYPES),
  fileSize: z.number().int().positive(),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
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
