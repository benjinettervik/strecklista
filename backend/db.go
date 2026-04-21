package main

import (
	"database/sql"
	"log"
	"strings"

	_ "modernc.org/sqlite"
)

func OpenDB(path string) *sql.DB {
	db, err := sql.Open("sqlite", path)
	if err != nil {
		log.Fatalf("open db: %v", err)
	}
	// Enforce foreign keys (not strictly needed with snapshot model but good default)
	if _, err := db.Exec(`PRAGMA foreign_keys = ON;`); err != nil {
		log.Fatalf("pragma: %v", err)
	}
	migrate(db)
	return db
}

func migrate(db *sql.DB) {
	// Base schema — drink types and registered drinks (consumption log).
	stmts := []string{
		`CREATE TABLE IF NOT EXISTS drink_types (
			id         INTEGER PRIMARY KEY AUTOINCREMENT,
			name       TEXT NOT NULL,
			price      REAL NOT NULL,
			created_at TEXT NOT NULL
		);`,
		`CREATE TABLE IF NOT EXISTS registered_drinks (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			person      TEXT NOT NULL,
			drink_name  TEXT NOT NULL,
			drink_price REAL NOT NULL,
			date        TEXT NOT NULL
		);`,
		`CREATE INDEX IF NOT EXISTS idx_reg_date   ON registered_drinks(date);`,
		`CREATE INDEX IF NOT EXISTS idx_reg_person ON registered_drinks(person);`,
	}
	for _, s := range stmts {
		if _, err := db.Exec(s); err != nil {
			log.Fatalf("migrate: %v\nstmt: %s", err, s)
		}
	}

	// Drop legacy columns if present (pre-existing DBs from before category/active removal).
	dropColumnIfExists(db, "drink_types", "category")
	dropColumnIfExists(db, "drink_types", "active")
	dropColumnIfExists(db, "registered_drinks", "category")
}

// dropColumnIfExists is an idempotent best-effort ALTER TABLE DROP COLUMN.
// SQLite 3.35+ supports DROP COLUMN. If the column doesn't exist, we skip.
func dropColumnIfExists(db *sql.DB, table, column string) {
	if !columnExists(db, table, column) {
		return
	}
	stmt := `ALTER TABLE ` + table + ` DROP COLUMN ` + column
	if _, err := db.Exec(stmt); err != nil {
		// Not fatal — just log so an ancient SQLite build doesn't break start-up.
		log.Printf("warning: could not drop column %s.%s: %v", table, column, err)
	}
}

func columnExists(db *sql.DB, table, column string) bool {
	rows, err := db.Query(`PRAGMA table_info(` + table + `)`)
	if err != nil {
		return false
	}
	defer rows.Close()
	for rows.Next() {
		var cid int
		var name, ctype string
		var notnull, pk int
		var dflt sql.NullString
		if err := rows.Scan(&cid, &name, &ctype, &notnull, &dflt, &pk); err != nil {
			return false
		}
		if strings.EqualFold(name, column) {
			return true
		}
	}
	return false
}
