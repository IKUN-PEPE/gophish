package controllers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"testing"
)

func TestHealthzAndReadyz(t *testing.T) {
	ctx := setupTest(t)
	defer tearDown(t, ctx)

	for _, ep := range []string{"/healthz", "/readyz"} {
		resp, err := http.Get(fmt.Sprintf("%s%s", ctx.adminServer.URL, ep))
		if err != nil {
			t.Fatalf("error requesting %s: %v", ep, err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200 from %s, got %d", ep, resp.StatusCode)
		}
		if resp.Header.Get("X-Request-Id") == "" {
			t.Fatalf("expected X-Request-Id header on %s", ep)
		}
		if resp.Header.Get("X-Content-Type-Options") != "nosniff" {
			t.Fatalf("expected nosniff security header on %s", ep)
		}
		var payload map[string]interface{}
		if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
			t.Fatalf("invalid json from %s: %v", ep, err)
		}
		if payload["status"] == "" {
			t.Fatalf("missing status field from %s", ep)
		}
	}
}
