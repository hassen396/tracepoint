package migrations

import (
	"context"
	"embed"
	"fmt"

	"gorm.io/gorm"
)

//go:embed *.sql
var files embed.FS

// Apply records each migration in the same transaction as its schema changes.
func Apply(ctx context.Context, db *gorm.DB) error {
	migrations, err := files.ReadDir(".")
	if err != nil {
		return err
	}

	return db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// Serialize startup migrations when several instances share a database.
		if err := tx.Exec("SELECT pg_advisory_xact_lock(41018, 1)").Error; err != nil {
			return err
		}
		if err := tx.Exec(`
			CREATE TABLE IF NOT EXISTS schema_migrations (
				version text PRIMARY KEY,
				applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
			)
		`).Error; err != nil {
			return err
		}

		for _, migration := range migrations {
			name := migration.Name()
			var applied bool
			if err := tx.Raw("SELECT EXISTS (SELECT 1 FROM schema_migrations WHERE version = ?)", name).Scan(&applied).Error; err != nil {
				return err
			}
			if applied {
				continue
			}

			sql, err := files.ReadFile(name)
			if err != nil {
				return err
			}
			if err := tx.Exec(string(sql)).Error; err != nil {
				return fmt.Errorf("apply migration %s: %w", name, err)
			}
			if err := tx.Exec("INSERT INTO schema_migrations (version) VALUES (?)", name).Error; err != nil {
				return err
			}
		}

		return nil
	})
}
