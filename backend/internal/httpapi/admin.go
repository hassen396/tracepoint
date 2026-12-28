package httpapi

import (
	"context"
	"crypto/subtle"
	"errors"
	"net/http"
	"regexp"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"tracepoint/backend/internal/owner"
)

const sessionHeader = "X-Tracepoint-Session"

var uuidPattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

func RegisterAdmin(router *gin.Engine, store *owner.Store, token string) {
	admin := router.Group("/api/v1/admin", requireProxy(token))
	admin.POST("/login", func(c *gin.Context) {
		var input struct {
			Username string `json:"username"`
			Password string `json:"password"`
		}
		if !readJSON(c, &input) {
			return
		}
		ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
		defer cancel()
		session, err := store.Login(ctx, input.Username, input.Password)
		switch {
		case errors.Is(err, owner.ErrCredentials):
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid_credentials"})
		case errors.Is(err, owner.ErrRateLimit):
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate_limited"})
		case errors.Is(err, owner.ErrDisabled):
			c.JSON(http.StatusServiceUnavailable, gin.H{"error": "owner_not_configured"})
		case err != nil:
			serviceUnavailable(c)
		default:
			c.JSON(http.StatusCreated, session)
		}
	})

	admin.Use(requireOwner(store))
	admin.GET("/session", func(c *gin.Context) {
		c.Status(http.StatusNoContent)
	})
	admin.DELETE("/session", func(c *gin.Context) {
		if err := store.Logout(c.Request.Context(), c.GetHeader(sessionHeader)); err != nil {
			serviceUnavailable(c)
			return
		}
		c.Status(http.StatusNoContent)
	})
	admin.GET("/messages", func(c *gin.Context) {
		page, ok := readPage(c)
		if !ok {
			return
		}
		view := c.DefaultQuery("view", "inbox")
		if view != "inbox" && view != "archive" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_view"})
			return
		}
		items, err := store.Inbox(c.Request.Context(), view == "archive", page)
		if err != nil {
			serviceUnavailable(c)
			return
		}
		pageJSON(c, items)
	})
	admin.PATCH("/messages/:id", func(c *gin.Context) {
		id := c.Param("id")
		var input struct {
			Action string `json:"action"`
		}
		if !readJSON(c, &input) {
			return
		}
		if !uuidPattern.MatchString(id) || (input.Action != "read" && input.Action != "unread" && input.Action != "archive" && input.Action != "restore") {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_update"})
			return
		}
		updated, err := store.UpdateMessage(c.Request.Context(), id, input.Action)
		updateResponse(c, updated, err)
	})
	registerModeration(admin, store)
}

func requireProxy(token string) gin.HandlerFunc {
	expected := []byte("Bearer " + token)
	return func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		if subtle.ConstantTimeCompare([]byte(c.GetHeader("Authorization")), expected) != 1 {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		ctx, cancel := context.WithTimeout(c.Request.Context(), 6*time.Second)
		defer cancel()
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}

func requireOwner(store *owner.Store) gin.HandlerFunc {
	return func(c *gin.Context) {
		allowed, err := store.Authorize(c.Request.Context(), c.GetHeader(sessionHeader))
		if err != nil {
			c.Abort()
			serviceUnavailable(c)
			return
		}
		if !allowed {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		c.Next()
	}
}

func readJSON(c *gin.Context, input any) bool {
	if c.ContentType() != "application/json" {
		c.JSON(http.StatusUnsupportedMediaType, gin.H{"error": "expected_json"})
		return false
	}
	if err := decodeJSON(c, input); err != nil {
		var size *http.MaxBytesError
		if errors.As(err, &size) {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "request_too_large"})
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_json"})
		}
		return false
	}
	return true
}

func serviceUnavailable(c *gin.Context) {
	c.JSON(http.StatusServiceUnavailable, gin.H{"error": "service_unavailable"})
}

func readPage(c *gin.Context) (int, bool) {
	page, err := strconv.Atoi(c.DefaultQuery("page", "1"))
	if err != nil || page < 1 || page > 10000 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_page"})
		return 0, false
	}
	return page, true
}

func pageJSON[T any](c *gin.Context, items []T) {
	hasMore := len(items) > owner.PageSize
	if hasMore {
		items = items[:owner.PageSize]
	}
	c.JSON(http.StatusOK, gin.H{"items": items, "hasMore": hasMore})
}

func updateResponse(c *gin.Context, updated bool, err error) {
	switch {
	case err != nil:
		serviceUnavailable(c)
	case !updated:
		c.JSON(http.StatusNotFound, gin.H{"error": "not_found"})
	default:
		c.Status(http.StatusNoContent)
	}
}
