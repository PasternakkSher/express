import { db } from '../db/server';
import { filesTable, FilesTableInsertModel, FilesTableSelectModel } from '../db/schema';
import { and, eq, sql } from 'drizzle-orm';

export interface FileRecord {
    id?: number;
    user_id: number;
    filename: string;
    original_name: string;
    extension?: string;
    mime_type?: string;
    size?: number;
    upload_date?: Date;
}

// Создание файла
export async function createFile(file: FilesTableInsertModel): Promise<number> {
    const [result] = await db
        .insert(filesTable)
        .values(file)
        .execute();
    return result.insertId;
}

// Получение файла по id
export async function getFileById(fileId: number, userId: number): Promise<FilesTableSelectModel | null> {
    const [rows] = await db
        .select()
        .from(filesTable)
        .where(and(
            eq(filesTable.id, fileId),
            eq(filesTable.userId, userId),
        ))
        .execute();

    return rows ?? null;
}

// Получение списка файлов с пагинацией
export async function listFiles(
    userId: number,
    limit: number,
    offset: number
): Promise<{ files: FilesTableSelectModel[]; total: number }> {
    const rows = await db
        .select()
        .from(filesTable)
        .where(and(
            eq(filesTable.userId, userId),
        ))
        .limit(limit)
        .offset(offset)
        .execute();
    
    const [totalRows] = await db
        .select({
            total: sql<number>`count(*)`,
        })
        .from(filesTable)
        .where(and(
            eq(filesTable.userId, userId),
        ))
        .execute();

    const total = totalRows.total as number;

    return { files: rows, total };
}

// Обновление файла
export async function updateFile(fileId: number, userId: number, file: Partial<FilesTableSelectModel>): Promise<void> {
    if (!Object.keys(file).length) return;

    await db
        .update(filesTable)
        .set(file)
        .where(and(
            eq(filesTable.id, fileId),
            eq(filesTable.userId, userId),
        ))
        .execute();
}

// Удаление файла
export async function deleteFile(fileId: number, userId: number): Promise<void> {
    await db
        .delete(filesTable)
        .where(and(
            eq(filesTable.id, fileId),
            eq(filesTable.userId, userId),
        ))
        .execute();
}
