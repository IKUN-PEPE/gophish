-- +goose Up
-- SQL in section 'Up' is executed when this migration is applied
CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id"          INTEGER PRIMARY KEY AUTOINCREMENT,
    "user_id"     INTEGER NOT NULL DEFAULT 0,
    "username"    VARCHAR(255) NOT NULL DEFAULT '',
    "action"      VARCHAR(100) NOT NULL,
    "resource"    VARCHAR(100) NOT NULL DEFAULT '',
    "resource_id" VARCHAR(100) NOT NULL DEFAULT '',
    "details"     TEXT,
    "ip_address"  VARCHAR(100) NOT NULL DEFAULT '',
    "user_agent"  VARCHAR(512) NOT NULL DEFAULT '',
    "created_at"  DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_audit_logs_created_at" ON "audit_logs" ("created_at");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_action" ON "audit_logs" ("action");

-- +goose Down
-- SQL section 'Down' is executed when this migration is rolled back
DROP INDEX IF EXISTS "idx_audit_logs_action";
DROP INDEX IF EXISTS "idx_audit_logs_created_at";
DROP TABLE IF EXISTS "audit_logs";
