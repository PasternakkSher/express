import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { mysqlTable, index, primaryKey, int, varchar, bigint, timestamp, unique, tinyint } from "drizzle-orm/mysql-core"

export const filesTable = mysqlTable("files", {
	id: int().autoincrement().notNull(),
	userId: int("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" } ),
	filename: varchar({ length: 255 }).notNull(),
	originalName: varchar("original_name", { length: 255 }).notNull(),
	extension: varchar({ length: 50 }),
	mimeType: varchar("mime_type", { length: 100 }),
	size: bigint({ mode: "number" }),
	uploadDate: timestamp("upload_date", { mode: 'string' }).defaultNow(),
},
(table) => [
	index("user_id").on(table.userId),
	primaryKey({ columns: [table.id], name: "files_id"}),
]);

export type FilesTableSelectModel = InferSelectModel<typeof filesTable>;
export type FilesTableInsertModel = InferInsertModel<typeof filesTable>;

export const sessionsTable = mysqlTable("sessions", {
	id: int().autoincrement().notNull(),
	userId: int("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" } ),
	jti: varchar({ length: 100 }).notNull(),
	refreshToken: varchar("refresh_token", { length: 500 }).notNull(),
	deviceInfo: varchar("device_info", { length: 255 }),
	issuedAt: timestamp("issued_at", { mode: 'string' }).defaultNow(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	revoked: tinyint().default(0),
},
(table) => [
	index("user_id").on(table.userId),
	primaryKey({ columns: [table.id], name: "sessions_id"}),
]);

export type SessionsTableSelectSchema = InferSelectModel<typeof sessionsTable>;
export type SessionsTableInsertSchema = InferInsertModel<typeof sessionsTable>;

export const usersTable = mysqlTable("users", {
	id: int().autoincrement().notNull(),
	identifier: varchar({ length: 255 }).notNull(),
	passwordHash: varchar("password_hash", { length: 255 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "users_id"}),
	unique("identifier").on(table.identifier),
]);

export type UsersTableSelectSchema = InferSelectModel<typeof usersTable>;
export type UsersTableInsertSchema = InferInsertModel<typeof usersTable>;
