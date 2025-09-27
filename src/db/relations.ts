import { relations } from "drizzle-orm/relations";
import { usersTable, filesTable, sessionsTable } from "./schema";

export const filesRelations = relations(filesTable, ({one}) => ({
	user: one(usersTable, {
		fields: [filesTable.userId],
		references: [usersTable.id]
	}),
}));

export const usersRelations = relations(usersTable, ({many}) => ({
	files: many(filesTable),
	sessions: many(sessionsTable),
}));

export const sessionsRelations = relations(sessionsTable, ({one}) => ({
	user: one(usersTable, {
		fields: [sessionsTable.userId],
		references: [usersTable.id]
	}),
}));