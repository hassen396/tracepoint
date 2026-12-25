package owner

import (
	"context"
	"time"

	"gorm.io/gorm"
)

const PageSize = 20

type InboxMessage struct {
	ID         string     `json:"id"`
	Name       string     `json:"name"`
	Email      string     `json:"email"`
	Message    string     `json:"message"`
	CreatedAt  time.Time  `json:"createdAt"`
	ReadAt     *time.Time `json:"readAt"`
	ArchivedAt *time.Time `json:"archivedAt"`
}

func (s *Store) Inbox(ctx context.Context, archived bool, page int) ([]InboxMessage, error) {
	var messages = make([]InboxMessage, 0, PageSize+1)
	query := s.db.WithContext(ctx).Table("contact_messages")
	if archived {
		query = query.Where("archived_at IS NOT NULL")
	} else {
		query = query.Where("archived_at IS NULL")
	}
	err := query.Order("created_at DESC, id DESC").Offset((page - 1) * PageSize).Limit(PageSize + 1).Find(&messages).Error
	return messages, err
}

func (s *Store) UpdateMessage(ctx context.Context, id, action string) (bool, error) {
	updates := map[string]any{}
	switch action {
	case "read":
		updates["read_at"] = gorm.Expr("COALESCE(read_at, statement_timestamp())")
	case "unread":
		updates["read_at"] = nil
	case "archive":
		updates["archived_at"] = gorm.Expr("COALESCE(archived_at, statement_timestamp())")
	case "restore":
		updates["archived_at"] = nil
	default:
		return false, nil
	}

	result := s.db.WithContext(ctx).Table("contact_messages").Where("id = ?", id).Updates(updates)
	return result.RowsAffected > 0, result.Error
}
