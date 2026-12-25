package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"tracepoint/backend/internal/contact"
)

type fakeStore func(context.Context, contact.Message) (bool, error)

func (f fakeStore) Save(ctx context.Context, message contact.Message) (bool, error) {
	return f(ctx, message)
}

func TestContactResponses(t *testing.T) {
	gin.SetMode(gin.TestMode)
	token := strings.Repeat("x", 32)
	valid := `{"id":"838d7734-7463-4c75-8fe7-1bdfc8943f32","name":" Sender ","email":"sender@example.com","message":" Hello "}`
	tests := []struct {
		name      string
		token     string
		payload   string
		created   bool
		storeErr  error
		wantCode  int
		wantCalls int
	}{
		{"unauthorized", "", valid, false, nil, http.StatusUnauthorized, 0},
		{"extra JSON", token, valid + "{}", false, nil, http.StatusBadRequest, 0},
		{"invalid ID", token, strings.Replace(valid, "838d7734", "invalid!", 1), false, nil, http.StatusBadRequest, 0},
		{"oversized body", token, strings.Repeat(" ", 70<<10) + valid, false, nil, http.StatusRequestEntityTooLarge, 0},
		{"created", token, valid, true, nil, http.StatusCreated, 1},
		{"replay", token, valid, false, nil, http.StatusOK, 1},
		{"conflict", token, valid, false, contact.ErrConflict, http.StatusConflict, 1},
		{"rate limit", token, valid, false, contact.ErrRateLimit, http.StatusTooManyRequests, 1},
		{"storage failure", token, valid, false, errors.New("private driver detail"), http.StatusServiceUnavailable, 1},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			calls := 0
			store := fakeStore(func(ctx context.Context, message contact.Message) (bool, error) {
				calls++
				if message.Name != "Sender" || message.Body != "Hello" {
					t.Fatalf("message was not normalized: %+v", message)
				}
				if _, ok := ctx.Deadline(); !ok {
					t.Fatal("storage context has no deadline")
				}
				return tt.created, tt.storeErr
			})
			router := New(func(context.Context) error { return nil }, store, token)
			request := httptest.NewRequest(http.MethodPost, "/api/v1/contact-messages", strings.NewReader(tt.payload))
			request.Header.Set("Content-Type", "application/json")
			if tt.token != "" {
				request.Header.Set("Authorization", "Bearer "+tt.token)
			}
			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)

			if response.Code != tt.wantCode || calls != tt.wantCalls {
				t.Errorf("got status %d and %d store calls, want %d and %d", response.Code, calls, tt.wantCode, tt.wantCalls)
			}
			if strings.Contains(response.Body.String(), "private driver detail") {
				t.Error("response included a storage error")
			}
		})
	}
}

func TestLivenessDoesNotDependOnPostgres(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := New(func(context.Context) error { return errors.New("database unavailable") }, nil, "unused")
	for route, want := range map[string]int{"/healthz": http.StatusOK, "/readyz": http.StatusServiceUnavailable} {
		response := httptest.NewRecorder()
		router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, route, nil))
		if response.Code != want {
			t.Errorf("%s returned %d, want %d", route, response.Code, want)
		}
	}
}
