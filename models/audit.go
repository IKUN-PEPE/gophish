package models

import (
	"net"
	"net/http"
	"strings"
	"time"

	log "github.com/gophish/gophish/logger"
)

// AuditLog records security-sensitive administrative and campaign lifecycle actions
// for enterprise compliance and forensic auditing.
type AuditLog struct {
	Id         int64     `json:"id"`
	UserId     int64     `json:"user_id"`
	Username   string    `json:"username"`
	Action     string    `json:"action"`
	Resource   string    `json:"resource"`
	ResourceId string    `json:"resource_id"`
	Details    string    `json:"details"`
	IPAddress  string    `json:"ip_address"`
	UserAgent  string    `json:"user_agent"`
	CreatedAt  time.Time `json:"created_at"`
}

// TableName sets the database table name for AuditLog.
func (AuditLog) TableName() string {
	return "audit_logs"
}

// AuditLogFilter controls pagination and filtering for audit log queries.
type AuditLogFilter struct {
	Action   string
	Username string
	Resource string
	Limit    int
	Offset   int
}

// ExtractClientIP resolves the client IP cleanly from an HTTP request.
func ExtractClientIP(r *http.Request) string {
	if r == nil {
		return ""
	}
	if xff := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); xff != "" {
		parts := strings.Split(xff, ",")
		if ip := strings.TrimSpace(parts[0]); ip != "" {
			return ip
		}
	}
	if xri := strings.TrimSpace(r.Header.Get("X-Real-IP")); xri != "" {
		return xri
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

// RecordAuditLog persists an audit entry. Errors are logged rather than failing
// the primary business operation so compliance logging stays non-disruptive.
func RecordAuditLog(entry AuditLog) {
	if db == nil {
		return
	}
	if entry.CreatedAt.IsZero() {
		entry.CreatedAt = time.Now().UTC()
	}
	if len(entry.UserAgent) > 512 {
		entry.UserAgent = entry.UserAgent[:512]
	}
	if err := db.Create(&entry).Error; err != nil {
		log.Warnf("failed to record audit log (%s): %v", entry.Action, err)
	}
}

// RecordRequestAudit is a convenience helper to log an HTTP-triggered audit event.
func RecordRequestAudit(r *http.Request, userId int64, username, action, resource, resourceId, details string) {
	ua := ""
	if r != nil {
		ua = r.UserAgent()
	}
	RecordAuditLog(AuditLog{
		UserId:     userId,
		Username:   username,
		Action:     action,
		Resource:   resource,
		ResourceId: resourceId,
		Details:    details,
		IPAddress:  ExtractClientIP(r),
		UserAgent:  ua,
		CreatedAt:  time.Now().UTC(),
	})
}

// GetAuditLogs returns paginated audit log entries in reverse chronological order.
func GetAuditLogs(f AuditLogFilter) ([]AuditLog, int64, error) {
	if f.Limit <= 0 {
		f.Limit = 100
	}
	if f.Limit > 500 {
		f.Limit = 500
	}
	if f.Offset < 0 {
		f.Offset = 0
	}

	query := db.Model(&AuditLog{})
	if f.Action != "" {
		query = query.Where("action = ?", f.Action)
	}
	if f.Username != "" {
		query = query.Where("username = ?", f.Username)
	}
	if f.Resource != "" {
		query = query.Where("resource = ?", f.Resource)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	logs := []AuditLog{}
	err := query.Order("id desc").Limit(f.Limit).Offset(f.Offset).Find(&logs).Error
	return logs, total, err
}

// SystemCounts summarizes entity counts across the platform for admin telemetry.
type SystemCounts struct {
	Users           int64 `json:"users"`
	Campaigns       int64 `json:"campaigns"`
	ActiveCampaigns int64 `json:"active_campaigns"`
	QueuedMailLogs  int64 `json:"queued_maillogs"`
	Groups          int64 `json:"groups"`
	Templates       int64 `json:"templates"`
	LandingPages    int64 `json:"landing_pages"`
	SendingProfiles int64 `json:"sending_profiles"`
	Webhooks        int64 `json:"webhooks"`
	AuditLogs       int64 `json:"audit_logs"`
}

// GetSystemCounts returns aggregate database entity counts for /api/system/status.
func GetSystemCounts() (SystemCounts, error) {
	var c SystemCounts
	if db == nil {
		return c, nil
	}
	db.Model(&User{}).Count(&c.Users)
	db.Model(&Campaign{}).Count(&c.Campaigns)
	db.Model(&Campaign{}).Where("status IN (?)", []string{CampaignInProgress, CampaignQueued}).Count(&c.ActiveCampaigns)
	db.Model(&MailLog{}).Count(&c.QueuedMailLogs)
	db.Model(&Group{}).Count(&c.Groups)
	db.Model(&Template{}).Count(&c.Templates)
	db.Model(&Page{}).Count(&c.LandingPages)
	db.Model(&SMTP{}).Count(&c.SendingProfiles)
	db.Model(&Webhook{}).Count(&c.Webhooks)
	db.Model(&AuditLog{}).Count(&c.AuditLogs)
	return c, nil
}
