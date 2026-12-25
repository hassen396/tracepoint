package httpapi

import (
	"context"
	"crypto/subtle"
	_ "embed"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"tracepoint/backend/internal/contact"
)

//go:embed openapi.json
var openAPIDocument []byte

type ContactStore interface {
	Save(context.Context, contact.Message) (bool, error)
}

func New(ping func(context.Context) error, store ContactStore, token string) *gin.Engine {
	router := gin.New()
	_ = router.SetTrustedProxies(nil)
	router.HandleMethodNotAllowed = true
	router.Use(gin.CustomRecoveryWithWriter(nil, func(c *gin.Context, _ any) {
		// Request headers and contact fields may contain private data.
		slog.Error("request panicked", "route", c.FullPath())
		c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "internal_error"})
	}))

	router.GET("/healthz", func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})
	router.GET("/readyz", func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if ping(ctx) != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unavailable"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ready"})
	})
	router.GET("/openapi.json", func(c *gin.Context) {
		c.Data(http.StatusOK, "application/json", openAPIDocument)
	})

	router.POST("/api/v1/contact-messages", createContactMessage(store, []byte("Bearer "+token)))
	return router
}

func createContactMessage(store ContactStore, authorization []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		if subtle.ConstantTimeCompare([]byte(c.GetHeader("Authorization")), authorization) != 1 {
			c.Header("WWW-Authenticate", "Bearer")
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}

		mediaType, _, err := mime.ParseMediaType(c.GetHeader("Content-Type"))
		if err != nil || mediaType != "application/json" {
			c.JSON(http.StatusUnsupportedMediaType, gin.H{"error": "expected_json"})
			return
		}
		var input contact.Message
		if err := decodeContact(c, &input); err != nil {
			var sizeError *http.MaxBytesError
			if errors.As(err, &sizeError) {
				c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "request_too_large"})
				return
			}
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_json"})
			return
		}

		message, err := input.Normalize()
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_fields", "detail": err.Error()})
			return
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 4*time.Second)
		defer cancel()
		created, err := store.Save(ctx, message)
		switch {
		case errors.Is(err, contact.ErrConflict):
			c.JSON(http.StatusConflict, gin.H{"error": "submission_conflict"})
		case errors.Is(err, contact.ErrRateLimit):
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate_limited"})
		case err != nil:
			slog.Error("contact message storage failed")
			c.JSON(http.StatusServiceUnavailable, gin.H{"error": "contact_unavailable"})
		case created:
			c.JSON(http.StatusCreated, gin.H{"status": "stored"})
		default:
			c.JSON(http.StatusOK, gin.H{"status": "stored"})
		}
	}
}

func decodeContact(c *gin.Context, input *contact.Message) error {
	const maxContactBytes = 64 << 10
	decoder := json.NewDecoder(http.MaxBytesReader(c.Writer, c.Request.Body, maxContactBytes))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(input); err != nil {
		return err
	}
	if err := decoder.Decode(new(json.RawMessage)); !errors.Is(err, io.EOF) {
		if err != nil {
			return err
		}
		return errors.New("expected one JSON object")
	}
	return nil
}
