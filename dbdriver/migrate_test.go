package dbdriver

import (
	"database/sql"
	"testing"
)

func TestMigrateUpIdempotent(t *testing.T) {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatalf("failed opening pure-Go sqlite3: %v", err)
	}
	defer db.Close()

	migrationsDir := "../db/db_sqlite3/migrations"
	if err := MigrateUp(db, "sqlite3", migrationsDir); err != nil {
		t.Fatalf("first MigrateUp failed: %v", err)
	}
	// Running a second time must be a safe no-op
	if err := MigrateUp(db, "sqlite3", migrationsDir); err != nil {
		t.Fatalf("second MigrateUp failed: %v", err)
	}

	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM audit_logs").Scan(&count); err != nil {
		t.Fatalf("expected audit_logs table to exist after migrations: %v", err)
	}
	if err := db.QueryRow("SELECT COUNT(*) FROM goose_db_version").Scan(&count); err != nil || count < 20 {
		t.Fatalf("expected goose_db_version history populated, count=%d err=%v", count, err)
	}
}

func TestMigrateUpParentDirResolution(t *testing.T) {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatalf("failed opening pure-Go sqlite3: %v", err)
	}
	defer db.Close()

	// Matches runtime config.json where MigrationsPath = "db/db_sqlite3"
	if err := MigrateUp(db, "sqlite3", "../db/db_sqlite3"); err != nil {
		t.Fatalf("MigrateUp with parent dir failed: %v", err)
	}
	var roles int
	if err := db.QueryRow("SELECT COUNT(*) FROM roles").Scan(&roles); err != nil || roles < 2 {
		t.Fatalf("expected roles table seeded, roles=%d err=%v", roles, err)
	}
}
