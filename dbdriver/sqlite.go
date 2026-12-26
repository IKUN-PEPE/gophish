// Package dbdriver registers the pure-Go SQLite driver under the "sqlite3"
// database/sql driver name so Gophish builds and runs cleanly with CGO_ENABLED=0
// across Linux, Windows, and macOS (amd64 and arm64) while staying 100%
// compatible with existing GORM and Goose sqlite3 configurations and databases.
package dbdriver

import (
	"database/sql"

	"modernc.org/sqlite"
)

func init() {
	for _, name := range sql.Drivers() {
		if name == "sqlite3" {
			return
		}
	}
	sql.Register("sqlite3", &sqlite.Driver{})
}
