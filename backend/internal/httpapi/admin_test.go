package httpapi

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"tracepoint/backend/internal/owner"
)

func TestOwnerRoutesRequireASession(t *testing.T) {
	gin.SetMode(gin.TestMode)
	const token = "test-proxy-token"
	router := gin.New()
	store, err := owner.New(nil, "", "")
	if err != nil {
		t.Fatal(err)
	}
	RegisterAdmin(router, store, token)

	for _, route := range []struct{ method, path string }{
		{http.MethodGet, "/api/v1/admin/messages"},
		{http.MethodPatch, "/api/v1/admin/messages/838d7734-7463-4c75-8fe7-1bdfc8943f32"},
		{http.MethodGet, "/api/v1/admin/comments"},
		{http.MethodPatch, "/api/v1/admin/comments/838d7734-7463-4c75-8fe7-1bdfc8943f32"},
		{http.MethodGet, "/api/v1/admin/session"},
		{http.MethodDelete, "/api/v1/admin/session"},
	} {
		request := httptest.NewRequest(route.method, route.path, strings.NewReader(`{"status":"approved"}`))
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Authorization", "Bearer "+token)
		response := httptest.NewRecorder()
		router.ServeHTTP(response, request)
		if response.Code != http.StatusUnauthorized || response.Header().Get("Cache-Control") != "no-store" {
			t.Errorf("%s %s returned %d with cache policy %q, want 401 and no-store",
				route.method, route.path, response.Code, response.Header().Get("Cache-Control"))
		}
	}
}
