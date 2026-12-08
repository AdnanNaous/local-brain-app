CREATE TABLE IF NOT EXISTS storage_owners (
 owner TEXT PRIMARY KEY NOT NULL, initialized INTEGER NOT NULL DEFAULT 0,
 legacy_bytes INTEGER NOT NULL DEFAULT 0, legacy_objects INTEGER NOT NULL DEFAULT 0,
 init_token TEXT, updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS storage_allocations (
 owner TEXT NOT NULL, object_key TEXT PRIMARY KEY NOT NULL,
 bytes INTEGER NOT NULL CHECK(bytes>=0), state INTEGER NOT NULL DEFAULT 0,
 multipart INTEGER NOT NULL DEFAULT 0, upload_id TEXT, format TEXT, name TEXT, created INTEGER, token TEXT NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS storage_allocations_owner ON storage_allocations(owner,state,updated);
