import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
export const storageOwners=sqliteTable('storage_owners',{owner:text('owner').primaryKey(),initialized:integer('initialized').notNull().default(0),legacyBytes:integer('legacy_bytes').notNull().default(0),legacyObjects:integer('legacy_objects').notNull().default(0),initToken:text('init_token'),updated:integer('updated').notNull()});
export const storageAllocations=sqliteTable('storage_allocations',{owner:text('owner').notNull(),objectKey:text('object_key').primaryKey(),bytes:integer('bytes').notNull(),state:integer('state').notNull().default(0),multipart:integer('multipart').notNull().default(0),uploadId:text('upload_id'),format:text('format'),name:text('name'),created:integer('created'),token:text('token').notNull(),updated:integer('updated').notNull()});
export const boards = sqliteTable('boards', {
  owner: text('owner').notNull(), id: text('id').notNull(),
  document: text('document').notNull(), revision: integer('revision').notNull().default(1),
  updatedAt: integer('updated_at').notNull(), deleted: integer('deleted').notNull().default(0),
}, table => [primaryKey({ columns: [table.owner, table.id] })]);
