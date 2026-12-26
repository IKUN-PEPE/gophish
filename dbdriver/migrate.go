package dbdriver

import (
	"bufio"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
)

type migrationFile struct {
	Version int64
	Name    string
	Path    string
}

// MigrateUp runs all unapplied SQL migrations in migrationsDir against db using
// the standard goose_db_version schema so existing Gophish SQLite3 and MySQL
// databases remain 100% compatible without CGO dependencies.
func MigrateUp(db *sql.DB, driverName, migrationsDir string) error {
	migrations, err := collectMigrations(migrationsDir)
	if err != nil {
		return fmt.Errorf("failed to read migrations from %s: %w", migrationsDir, err)
	}
	if err := ensureVersionTable(db, driverName); err != nil {
		return fmt.Errorf("failed to ensure goose_db_version table: %w", err)
	}
	currentVersion, err := getCurrentVersion(db)
	if err != nil {
		return fmt.Errorf("failed to query current db version: %w", err)
	}

	for _, m := range migrations {
		if m.Version <= currentVersion {
			continue
		}
		stmts, err := parseUpStatements(m.Path)
		if err != nil {
			return fmt.Errorf("failed to parse migration %s: %w", m.Name, err)
		}
		if err := applyMigration(db, driverName, m, stmts); err != nil {
			return fmt.Errorf("migration %s failed: %w", m.Name, err)
		}
	}
	return nil
}

func ensureVersionTable(db *sql.DB, driverName string) error {
	rows, err := db.Query("SELECT version_id, is_applied FROM goose_db_version ORDER BY id DESC LIMIT 1")
	if err == nil {
		rows.Close()
		return nil
	}
	var createSQL string
	switch driverName {
	case "mysql":
		createSQL = `CREATE TABLE IF NOT EXISTS goose_db_version (
			id serial NOT NULL,
			version_id bigint NOT NULL,
			is_applied boolean NOT NULL,
			tstamp timestamp NULL default now(),
			PRIMARY KEY(id)
		);`
	default:
		createSQL = `CREATE TABLE IF NOT EXISTS goose_db_version (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			version_id INTEGER NOT NULL,
			is_applied INTEGER NOT NULL,
			tstamp TIMESTAMP DEFAULT (datetime('now'))
		);`
	}
	if _, err := db.Exec(createSQL); err != nil {
		return err
	}
	_, err = db.Exec("INSERT INTO goose_db_version (version_id, is_applied) VALUES (?, ?)", 0, 1)
	return err
}

func getCurrentVersion(db *sql.DB) (int64, error) {
	rows, err := db.Query("SELECT version_id, is_applied FROM goose_db_version ORDER BY id DESC")
	if err != nil {
		return 0, err
	}
	defer rows.Close()

	toSkip := make(map[int64]bool)
	for rows.Next() {
		var version int64
		var isApplied bool
		if err := rows.Scan(&version, &isApplied); err != nil {
			return 0, err
		}
		if toSkip[version] {
			continue
		}
		if isApplied {
			return version, nil
		}
		toSkip[version] = true
	}
	return 0, rows.Err()
}

func resolveMigrationsDir(dir string) string {
	sub := filepath.Join(dir, "migrations")
	if info, err := os.Stat(sub); err == nil && info.IsDir() {
		return sub
	}
	return dir
}

func collectMigrations(dir string) ([]migrationFile, error) {
	resolved := resolveMigrationsDir(dir)
	entries, err := os.ReadDir(resolved)
	if err != nil {
		return nil, err
	}
	var files []migrationFile
	for _, entry := range entries {
		if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".sql") {
			continue
		}
		idx := strings.IndexByte(entry.Name(), '_')
		if idx <= 0 {
			continue
		}
		v, err := strconv.ParseInt(entry.Name()[:idx], 10, 64)
		if err != nil {
			continue
		}
		files = append(files, migrationFile{
			Version: v,
			Name:    entry.Name(),
			Path:    filepath.Join(resolved, entry.Name()),
		})
	}
	if len(files) == 0 {
		return nil, fmt.Errorf("no SQL migration files found in %s", resolved)
	}
	sort.Slice(files, func(i, j int) bool {
		return files[i].Version < files[j].Version
	})
	return files, nil
}

func parseUpStatements(path string) ([]string, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var stmts []string
	var buf strings.Builder
	inUp := false
	inStatementBlock := false

	scanner := bufio.NewScanner(f)
	// Support large SQL statements up to 4MB
	scanner.Buffer(make([]byte, 0, 64*1024), 4*1024*1024)
	for scanner.Scan() {
		line := scanner.Text()
		trimmed := strings.TrimSpace(line)

		if strings.HasPrefix(trimmed, "-- +goose ") {
			directive := strings.TrimSpace(strings.TrimPrefix(trimmed, "-- +goose "))
			switch directive {
			case "Up":
				inUp = true
			case "Down":
				inUp = false
			case "StatementBegin":
				inStatementBlock = true
			case "StatementEnd":
				inStatementBlock = false
				if s := strings.TrimSpace(buf.String()); s != "" {
					stmts = append(stmts, s)
				}
				buf.Reset()
			}
			continue
		}
		if !inUp {
			continue
		}
		if trimmed == "" || strings.HasPrefix(trimmed, "--") {
			continue
		}
		buf.WriteString(line)
		buf.WriteByte('\n')

		if !inStatementBlock && endsWithSemicolon(trimmed) {
			if s := strings.TrimSpace(buf.String()); s != "" {
				stmts = append(stmts, s)
			}
			buf.Reset()
		}
	}
	if err := scanner.Err(); err != nil {
		return nil, err
	}
	if s := strings.TrimSpace(buf.String()); s != "" {
		stmts = append(stmts, s)
	}
	return stmts, nil
}

func endsWithSemicolon(line string) bool {
	// Strip trailing inline comment if present outside quotes
	inSingle := false
	inDouble := false
	lastNonSpace := byte(0)
	for i := 0; i < len(line); i++ {
		c := line[i]
		if c == '\'' && !inDouble {
			inSingle = !inSingle
		} else if c == '"' && !inSingle {
			inDouble = !inDouble
		} else if !inSingle && !inDouble && c == '-' && i+1 < len(line) && line[i+1] == '-' {
			break
		}
		if c != ' ' && c != '\t' && c != '\r' && c != '\n' {
			lastNonSpace = c
		}
	}
	return lastNonSpace == ';'
}

func applyMigration(db *sql.DB, driverName string, m migrationFile, stmts []string) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	for _, stmt := range stmts {
		if _, err := tx.Exec(stmt); err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("executing %q: %w", stmt, err)
		}
	}
	if _, err := tx.Exec("INSERT INTO goose_db_version (version_id, is_applied) VALUES (?, ?)", m.Version, 1); err != nil {
		_ = tx.Rollback()
		return err
	}
	return tx.Commit()
}
