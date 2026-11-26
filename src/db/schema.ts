import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const deliverables = pgTable("deliverables", {
  id: uuid("id").defaultRandom().primaryKey(),
  creatorId: text("creator_id").notNull(),
  title: text("title").notNull(),
  magicToken: text("magic_token").notNull().unique(),
  status: text("status", {
    enum: ["pending", "changes_requested", "approved"],
  })
    .notNull()
    .default("pending"),
  lockDownload: boolean("lock_download").notNull().default(true),
  creatorNote: text("creator_note"),
  noteVisibility: text("note_visibility", {
    enum: ["private", "shared"],
  })
    .notNull()
    .default("private"),
  approverName: text("approver_name"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const versions = pgTable("versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  deliverableId: uuid("deliverable_id")
    .notNull()
    .references(() => deliverables.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  fileKey: text("file_key").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  versionId: uuid("version_id")
    .notNull()
    .references(() => versions.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  body: text("body").notNull(),
  // Normalized 0..100 percentage coordinates for image/PDF pin placement
  xPos: doublePrecision("x_pos"),
  yPos: doublePrecision("y_pos"),
  // Playback offset in seconds for video deliverables
  videoTimestamp: doublePrecision("video_timestamp"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
