package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gophish/gophish/models"
)

func (ctx *testContext) authedRequest(method, path string, body []byte) *httptest.ResponseRecorder {
	var reader *bytes.Reader
	if body != nil {
		reader = bytes.NewReader(body)
	} else {
		reader = bytes.NewReader(nil)
	}
	req := httptest.NewRequest(method, path, reader)
	req.Header.Set("Authorization", "Bearer "+ctx.apiKey)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	rr := httptest.NewRecorder()
	ctx.apiServer.ServeHTTP(rr, req)
	return rr
}

func TestAuditLogsAPI(t *testing.T) {
	ctx := setupTest(t)
	models.RecordAuditLog(models.AuditLog{
		UserId:     1,
		Username:   "admin",
		Action:     "login_success",
		Resource:   "session",
		ResourceId: "1",
		Details:    "Unit test login",
		IPAddress:  "127.0.0.1",
	})
	models.RecordAuditLog(models.AuditLog{
		UserId:     1,
		Username:   "admin",
		Action:     "campaign_created",
		Resource:   "campaign",
		ResourceId: "42",
		Details:    "Q4 Awareness Drill",
		IPAddress:  "10.0.0.5",
	})

	// JSON query with action filter
	rr := ctx.authedRequest(http.MethodGet, "/api/audit/?action=campaign_created&limit=10", nil)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for audit logs, got %d: %s", rr.Code, rr.Body.String())
	}
	var resp auditListResponse
	if err := json.NewDecoder(rr.Body).Decode(&resp); err != nil {
		t.Fatalf("failed decoding audit response: %v", err)
	}
	if resp.Total < 1 || len(resp.Items) < 1 || resp.Items[0].Action != "campaign_created" {
		t.Fatalf("unexpected audit response: %+v", resp)
	}

	// CSV export with UTF-8 BOM
	csvRR := ctx.authedRequest(http.MethodGet, "/api/audit/?format=csv", nil)
	if csvRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for audit CSV, got %d", csvRR.Code)
	}
	if !strings.Contains(csvRR.Header().Get("Content-Type"), "text/csv") {
		t.Fatalf("expected text/csv content type, got %s", csvRR.Header().Get("Content-Type"))
	}
	if !strings.Contains(csvRR.Body.String(), "Q4 Awareness Drill") {
		t.Fatalf("expected CSV output to contain audit details, got %s", csvRR.Body.String())
	}
}

func TestSystemStatusAPI(t *testing.T) {
	ctx := setupTest(t)
	rr := ctx.authedRequest(http.MethodGet, "/api/system/status", nil)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for system status, got %d: %s", rr.Code, rr.Body.String())
	}
	var st SystemStatusResponse
	if err := json.NewDecoder(rr.Body).Decode(&st); err != nil {
		t.Fatalf("failed decoding system status: %v", err)
	}
	if st.Status != "healthy" || !st.DatabaseOK || st.Counts.Users < 1 {
		t.Fatalf("unexpected system status payload: %+v", st)
	}
}

func TestCampaignReportAPI(t *testing.T) {
	ctx := setupTest(t)
	createTestData(t)

	campaigns, err := models.GetCampaigns(1)
	if err != nil || len(campaigns) == 0 {
		t.Fatalf("expected seeded campaign, err=%v", err)
	}
	cid := campaigns[0].Id

	// JSON Executive Report
	jsonRR := ctx.authedRequest(http.MethodGet, fmt.Sprintf("/api/campaigns/%d/report?format=json&lang=zh_CN", cid), nil)
	if jsonRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for JSON report, got %d: %s", jsonRR.Code, jsonRR.Body.String())
	}
	var report CampaignExecutiveReport
	if err := json.NewDecoder(jsonRR.Body).Decode(&report); err != nil {
		t.Fatalf("failed decoding report JSON: %v", err)
	}
	if report.CampaignID != cid || report.TotalTargets != 2 || report.Grade == "" || len(report.Recommendations) == 0 {
		t.Fatalf("unexpected executive report: %+v", report)
	}

	// HTML Printable Executive Report (Chinese)
	htmlRR := ctx.authedRequest(http.MethodGet, fmt.Sprintf("/api/campaigns/%d/report?format=html&lang=zh_CN", cid), nil)
	if htmlRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for HTML report, got %d", htmlRR.Code)
	}
	body := htmlRR.Body.String()
	if !strings.Contains(body, "企业安全意识演练评估报告") || !strings.Contains(body, "Test campaign") {
		t.Fatalf("HTML report missing expected Chinese executive headers")
	}

	// HTML Printable Executive Report (English)
	enRR := ctx.authedRequest(http.MethodGet, fmt.Sprintf("/api/campaigns/%d/report?format=html&lang=en_US", cid), nil)
	if enRR.Code != http.StatusOK || !strings.Contains(enRR.Body.String(), "Enterprise Security Awareness Report") {
		t.Fatalf("English HTML report failed: status=%d", enRR.Code)
	}
}

func TestOpenAPISpecAPI(t *testing.T) {
	ctx := setupTest(t)
	rr := ctx.authedRequest(http.MethodGet, "/api/openapi.json", nil)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for openapi spec, got %d", rr.Code)
	}
	var spec map[string]interface{}
	if err := json.NewDecoder(rr.Body).Decode(&spec); err != nil {
		t.Fatalf("invalid openapi json: %v", err)
	}
	if spec["openapi"] != "3.0.3" {
		t.Fatalf("unexpected openapi version: %v", spec["openapi"])
	}
}

func TestSMTPDiagnosticValidation(t *testing.T) {
	ctx := setupTest(t)
	// Missing host/from should return 400
	rr := ctx.authedRequest(http.MethodPost, "/api/smtp/test_connection", []byte(`{"host":"","from_address":"bad"}`))
	if rr.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid smtp diag request, got %d", rr.Code)
	}
}
