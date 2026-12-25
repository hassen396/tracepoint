package contact

import (
	"errors"
	"net/mail"
	"regexp"
	"strings"
	"unicode/utf8"
)

var (
	ErrConflict         = errors.New("submission ID already used with different fields")
	ErrRateLimit        = errors.New("contact submission rate limit reached")
	submissionIDPattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`)
)

type Message struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
	Body  string `json:"message" gorm:"column:message"`
}

func (Message) TableName() string { return "contact_messages" }

// Normalize validates the submitted fields and returns a trimmed copy.
func (m Message) Normalize() (Message, error) {
	m.ID = strings.ToLower(strings.TrimSpace(m.ID))
	m.Name = strings.TrimSpace(m.Name)
	m.Email = strings.TrimSpace(m.Email)
	m.Body = strings.TrimSpace(m.Body)

	if !submissionIDPattern.MatchString(m.ID) {
		return Message{}, errors.New("provide a valid submission ID")
	}
	if m.Name == "" || utf8.RuneCountInString(m.Name) > 100 || strings.ContainsAny(m.Name, "\x00\r\n") {
		return Message{}, errors.New("name must contain 1 to 100 characters on a single line")
	}
	address, err := mail.ParseAddress(m.Email)
	if err != nil || address.Address != m.Email || len(m.Email) > 254 {
		return Message{}, errors.New("provide a valid email address")
	}
	if m.Body == "" || utf8.RuneCountInString(m.Body) > 3000 || strings.ContainsRune(m.Body, 0) {
		return Message{}, errors.New("message must contain 1 to 3000 characters")
	}

	return m, nil
}
