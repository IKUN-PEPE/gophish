package api

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gophish/gophish/models"
)

type auditListResponse struct {
	Total  int64             `json:"total"`
	Limit  int               `json:"limit"`
	Offset int               `json:"offset"`
	Items  []models.AuditLog `json:"items"`
}

// AuditLogs returns paginated enterprise audit logs for system administrators.
// Supports ?action=, ?username=, ?resource=, ?limit=, ?offset=, and ?format=csv.
func (as *Server) AuditLogs(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		JSONResponse(w, models.Response{Success: false, Message: "Method not allowed"}, http.StatusMethodNotAllowed)
		return
	}
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))
	if limit <= 0 {
		limit = 100
	}
	if limit > 500 {
		limit = 500
	}
	if offset < 0 {
		offset = 0
	}
	filter := models.AuditLogFilter{
		Action:   q.Get("action"),
		Username: q.Get("username"),
		Resource: q.Get("resource"),
		Limit:    limit,
		Offset:   offset,
	}
	items, total, err := models.GetAuditLogs(filter)
	if err != nil {
		JSONResponse(w, models.Response{Success: false, Message: err.Error()}, http.StatusInternalServerError)
		return
	}

	if q.Get("format") == "csv" {
		var buf bytes.Buffer
		// Write UTF-8 BOM for seamless Excel compatibility in Chinese/Windows environments
		buf.Write([]byte{0xEF, 0xBB, 0xBF})
		cw := csv.NewWriter(&buf)
		_ = cw.Write([]string{"ID", "Timestamp (UTC)", "Username", "Action", "Resource", "Resource ID", "IP Address", "Details"})
		for _, item := range items {
			_ = cw.Write([]string{
				strconv.FormatInt(item.Id, 10),
				item.CreatedAt.UTC().Format(time.RFC3339),
				item.Username,
				item.Action,
				item.Resource,
				item.ResourceId,
				item.IPAddress,
				item.Details,
			})
		}
		cw.Flush()
		w.Header().Set("Content-Type", "text/csv; charset=utf-8")
		w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"gophish-audit-%s.csv\"", time.Now().UTC().Format("20060102-150405")))
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(buf.Bytes())
		return
	}

	JSONResponse(w, auditListResponse{
		Total:  total,
		Limit:  limit,
		Offset: offset,
		Items:  items,
	}, http.StatusOK)
}
