package owner

import (
	"context"
	"errors"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"gorm.io/gorm"
)

var (
	ErrCommentConflict = errors.New("comment ID already used with different fields")
	postSlug           = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)
)

type CommentInput struct {
	ID       string `json:"id"`
	PostSlug string `json:"postSlug"`
	Name     string `json:"name"`
	Body     string `json:"body"`
}

type PublicComment struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"createdAt"`
}

type ReviewComment struct {
	PublicComment
	PostSlug string `json:"postSlug"`
}

func ValidPostSlug(slug string) bool {
	return len(slug) <= 150 && postSlug.MatchString(slug)
}

func (c CommentInput) Normalize() (CommentInput, bool) {
	c.Name = strings.TrimSpace(c.Name)
	c.Body = strings.TrimSpace(c.Body)
	valid := ValidPostSlug(c.PostSlug) &&
		c.Name != "" && utf8.RuneCountInString(c.Name) <= 60 &&
		!strings.ContainsAny(c.Name, "\x00\r\n") &&
		c.Body != "" && utf8.RuneCountInString(c.Body) <= 2000 &&
		!strings.ContainsRune(c.Body, 0)
	return c, valid
}

func (s *Store) SubmitComment(ctx context.Context, comment CommentInput) error {
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Exec("SELECT pg_advisory_xact_lock(41018, 3)").Error; err != nil {
			return err
		}
		var existing CommentInput
		err := tx.Table("journal_comments").Take(&existing, "id = ?", comment.ID).Error
		if err == nil {
			if existing == comment {
				return nil
			}
			return ErrCommentConflict
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}

		var usage struct{ Total, PerPost int }
		if err := tx.Raw(`
			SELECT count(*) AS total, count(*) FILTER (WHERE post_slug = ?) AS per_post
			FROM journal_comments
			WHERE created_at >= statement_timestamp() - interval '10 minutes'
		`, comment.PostSlug).Scan(&usage).Error; err != nil {
			return err
		}
		if usage.PerPost >= 10 || usage.Total >= 40 {
			return ErrRateLimit
		}
		return tx.Table("journal_comments").Create(&comment).Error
	})
}

func (s *Store) PublicComments(ctx context.Context, slug string) ([]PublicComment, error) {
	comments := make([]PublicComment, 0)
	err := s.db.WithContext(ctx).Table("journal_comments").
		Select("id, name, body, created_at").
		Where("post_slug = ? AND status = 'approved'", slug).
		Order("created_at DESC, id DESC").Limit(100).Find(&comments).Error
	return comments, err
}

func (s *Store) ReviewComments(ctx context.Context, status string, page int) ([]ReviewComment, error) {
	comments := make([]ReviewComment, 0, PageSize+1)
	err := s.db.WithContext(ctx).Table("journal_comments").
		Select("id, name, body, created_at, post_slug").
		Where("status = ?", status).
		Order("created_at DESC, id DESC").Offset((page - 1) * PageSize).Limit(PageSize + 1).Find(&comments).Error
	return comments, err
}

func (s *Store) ModerateComment(ctx context.Context, id, status string) (bool, error) {
	result := s.db.WithContext(ctx).Table("journal_comments").Where("id = ?", id).Updates(map[string]any{
		"status":      status,
		"reviewed_at": gorm.Expr("CASE WHEN status = ? THEN reviewed_at ELSE statement_timestamp() END", status),
	})
	return result.RowsAffected > 0, result.Error
}
