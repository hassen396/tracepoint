package httpapi

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"tracepoint/backend/internal/owner"
)

func RegisterJournal(router *gin.Engine, store *owner.Store, token string) {
	journal := router.Group("/api/v1/journal", requireProxy(token))
	journal.GET("/:slug/comments", func(c *gin.Context) {
		if !store.Enabled() {
			serviceUnavailable(c)
			return
		}
		slug := c.Param("slug")
		if !owner.ValidPostSlug(slug) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_slug"})
			return
		}
		items, err := store.PublicComments(c.Request.Context(), slug)
		if err != nil {
			serviceUnavailable(c)
			return
		}
		c.JSON(http.StatusOK, gin.H{"items": items})
	})
	journal.POST("/:slug/comments", func(c *gin.Context) {
		if !store.Enabled() {
			serviceUnavailable(c)
			return
		}
		var input owner.CommentInput
		if !readJSON(c, &input) {
			return
		}
		input.PostSlug = c.Param("slug")
		comment, valid := input.Normalize()
		if !valid || !uuidPattern.MatchString(comment.ID) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_fields"})
			return
		}
		err := store.SubmitComment(c.Request.Context(), comment)
		switch {
		case errors.Is(err, owner.ErrCommentConflict):
			c.JSON(http.StatusConflict, gin.H{"error": "submission_conflict"})
		case errors.Is(err, owner.ErrRateLimit):
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate_limited"})
		case err != nil:
			serviceUnavailable(c)
		default:
			c.JSON(http.StatusAccepted, gin.H{"status": "received"})
		}
	})
}

func registerModeration(admin *gin.RouterGroup, store *owner.Store) {
	admin.GET("/comments", func(c *gin.Context) {
		page, ok := readPage(c)
		if !ok {
			return
		}
		status := c.DefaultQuery("status", "pending")
		if status != "pending" && status != "approved" && status != "rejected" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_status"})
			return
		}
		items, err := store.ReviewComments(c.Request.Context(), status, page)
		if err != nil {
			serviceUnavailable(c)
			return
		}
		pageJSON(c, items)
	})
	admin.PATCH("/comments/:id", func(c *gin.Context) {
		id := c.Param("id")
		var input struct {
			Status string `json:"status"`
		}
		if !readJSON(c, &input) {
			return
		}
		if !uuidPattern.MatchString(id) || (input.Status != "approved" && input.Status != "rejected") {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_update"})
			return
		}
		updated, err := store.ModerateComment(c.Request.Context(), id, input.Status)
		updateResponse(c, updated, err)
	})
}
