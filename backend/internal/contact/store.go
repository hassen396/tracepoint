package contact

import (
	"context"
	"errors"

	"gorm.io/gorm"
)

const (
	maxRecentMessages   = 30
	maxRecentFromSender = 3
)

type Store struct {
	db *gorm.DB
}

func NewStore(db *gorm.DB) *Store {
	return &Store{db: db}
}

// Save reports whether it inserted a new row. Replays do not count against the rate limit.
func (s *Store) Save(ctx context.Context, message Message) (bool, error) {
	created := false
	err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// Keep the lookup, rate check, and insert atomic across API instances.
		if err := tx.Exec("SELECT pg_advisory_xact_lock(41018, 2)").Error; err != nil {
			return err
		}

		var existing Message
		err := tx.First(&existing, "id = ?", message.ID).Error
		if err == nil {
			if existing == message {
				return nil
			}
			return ErrConflict
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}

		var usage struct {
			Total  int64
			Sender int64
		}
		if err := tx.Raw(`
			SELECT count(*) AS total,
			       count(*) FILTER (WHERE lower(email) = lower(?)) AS sender
			FROM contact_messages
			WHERE created_at >= statement_timestamp() - interval '10 minutes'
		`, message.Email).Scan(&usage).Error; err != nil {
			return err
		}
		if usage.Total >= maxRecentMessages || usage.Sender >= maxRecentFromSender {
			return ErrRateLimit
		}

		if err := tx.Create(&message).Error; err != nil {
			return err
		}
		created = true
		return nil
	})
	return created && err == nil, err
}
