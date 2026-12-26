package api

import (
	"net/http"

	"github.com/gophish/gophish/config"
)

// OpenAPISpec serves an embedded, self-hosted OpenAPI 3.0.3 specification so
// commercial deployments and air-gapped intranets have interactive API docs built in.
func (as *Server) OpenAPISpec(w http.ResponseWriter, r *http.Request) {
	ver := config.Version
	if ver == "" {
		ver = "0.13.0-enterprise"
	}
	spec := map[string]interface{}{
		"openapi": "3.0.3",
		"info": map[string]interface{}{
			"title":       "Gophish Enterprise API",
			"version":     ver,
			"description": "REST API for enterprise security awareness simulation, campaign orchestration, executive reporting, SMTP deliverability diagnostics, and compliance audit trails.",
		},
		"servers": []map[string]string{
			{"url": "/api", "description": "Current Gophish Admin Server"},
		},
		"components": map[string]interface{}{
			"securitySchemes": map[string]interface{}{
				"BearerAuth": map[string]interface{}{
					"type":   "http",
					"scheme": "bearer",
				},
			},
		},
		"security": []map[string]interface{}{
			{"BearerAuth": []string{}},
		},
		"paths": map[string]interface{}{
			"/campaigns/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "List all campaigns", "responses": map[string]interface{}{"200": map[string]string{"description": "Campaign list"}}},
				"post": map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Create and schedule a campaign", "responses": map[string]interface{}{"201": map[string]string{"description": "Campaign created"}}},
			},
			"/campaigns/summary": map[string]interface{}{
				"get": map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Get batched campaign statistics summaries", "responses": map[string]interface{}{"200": map[string]string{"description": "Campaign summaries"}}},
			},
			"/campaigns/{id}": map[string]interface{}{
				"get":    map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Get campaign details", "responses": map[string]interface{}{"200": map[string]string{"description": "Campaign object"}}},
				"delete": map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Delete campaign atomically", "responses": map[string]interface{}{"200": map[string]string{"description": "Deleted"}}},
			},
			"/campaigns/{id}/results": map[string]interface{}{
				"get": map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Get campaign recipient results and timeline", "responses": map[string]interface{}{"200": map[string]string{"description": "Campaign results"}}},
			},
			"/campaigns/{id}/complete": map[string]interface{}{
				"get": map[string]interface{}{"tags": []string{"Campaigns"}, "summary": "Mark campaign as completed", "responses": map[string]interface{}{"200": map[string]string{"description": "Completed"}}},
			},
			"/campaigns/{id}/report": map[string]interface{}{
				"get": map[string]interface{}{
					"tags":    []string{"Enterprise Reporting"},
					"summary": "Generate printable Executive Security Awareness Assessment Report (HTML or JSON)",
					"parameters": []map[string]interface{}{
						{"name": "format", "in": "query", "schema": map[string]string{"type": "string", "enum": "html,json"}},
						{"name": "lang", "in": "query", "schema": map[string]string{"type": "string", "enum": "zh_CN,en_US"}},
						{"name": "download", "in": "query", "schema": map[string]string{"type": "string"}},
					},
					"responses": map[string]interface{}{"200": map[string]string{"description": "Executive report"}},
				},
			},
			"/groups/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Groups"}, "summary": "List recipient groups", "responses": map[string]interface{}{"200": map[string]string{"description": "Group list"}}},
				"post": map[string]interface{}{"tags": []string{"Groups"}, "summary": "Create recipient group", "responses": map[string]interface{}{"201": map[string]string{"description": "Group created"}}},
			},
			"/templates/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Templates"}, "summary": "List email templates", "responses": map[string]interface{}{"200": map[string]string{"description": "Template list"}}},
				"post": map[string]interface{}{"tags": []string{"Templates"}, "summary": "Create email template", "responses": map[string]interface{}{"201": map[string]string{"description": "Template created"}}},
			},
			"/pages/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Landing Pages"}, "summary": "List landing pages", "responses": map[string]interface{}{"200": map[string]string{"description": "Page list"}}},
				"post": map[string]interface{}{"tags": []string{"Landing Pages"}, "summary": "Create landing page", "responses": map[string]interface{}{"201": map[string]string{"description": "Page created"}}},
			},
			"/smtp/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Sending Profiles"}, "summary": "List SMTP profiles", "responses": map[string]interface{}{"200": map[string]string{"description": "SMTP list"}}},
				"post": map[string]interface{}{"tags": []string{"Sending Profiles"}, "summary": "Create SMTP profile", "responses": map[string]interface{}{"201": map[string]string{"description": "SMTP created"}}},
			},
			"/smtp/test_connection": map[string]interface{}{
				"post": map[string]interface{}{"tags": []string{"Enterprise Diagnostics"}, "summary": "Verify SMTP handshake, authentication, MX, SPF and DMARC readiness", "responses": map[string]interface{}{"200": map[string]string{"description": "Diagnostic checklist"}}},
			},
			"/users/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Users (Admin)"}, "summary": "List platform users", "responses": map[string]interface{}{"200": map[string]string{"description": "User list"}}},
				"post": map[string]interface{}{"tags": []string{"Users (Admin)"}, "summary": "Create platform user", "responses": map[string]interface{}{"200": map[string]string{"description": "User created"}}},
			},
			"/webhooks/": map[string]interface{}{
				"get":  map[string]interface{}{"tags": []string{"Webhooks (Admin)"}, "summary": "List webhooks", "responses": map[string]interface{}{"200": map[string]string{"description": "Webhook list"}}},
				"post": map[string]interface{}{"tags": []string{"Webhooks (Admin)"}, "summary": "Create webhook", "responses": map[string]interface{}{"201": map[string]string{"description": "Webhook created"}}},
			},
			"/audit/": map[string]interface{}{
				"get": map[string]interface{}{"tags": []string{"Enterprise Audit (Admin)"}, "summary": "Query paginated security audit logs (JSON or CSV)", "responses": map[string]interface{}{"200": map[string]string{"description": "Audit logs"}}},
			},
			"/system/status": map[string]interface{}{
				"get": map[string]interface{}{"tags": []string{"Enterprise Telemetry (Admin)"}, "summary": "Get runtime, memory, database and entity telemetry", "responses": map[string]interface{}{"200": map[string]string{"description": "System status"}}},
			},
		},
	}
	JSONResponse(w, spec, http.StatusOK)
}
