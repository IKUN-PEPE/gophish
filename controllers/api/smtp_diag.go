package api

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/gophish/gophish/models"
)

type smtpDiagRequest struct {
	Host             string `json:"host"`
	Username         string `json:"username"`
	Password         string `json:"password"`
	FromAddress      string `json:"from_address"`
	IgnoreCertErrors bool   `json:"ignore_cert_errors"`
}

// DiagnosticCheck represents a single pre-flight SMTP or DNS deliverability check.
type DiagnosticCheck struct {
	Name      string `json:"name"`
	Status    string `json:"status"` // "pass", "warn", "fail"
	Detail    string `json:"detail"`
	LatencyMs int64  `json:"latency_ms,omitempty"`
}

// SMTPDiagnosticResponse summarizes connectivity and email authentication readiness.
type SMTPDiagnosticResponse struct {
	Success bool              `json:"success"`
	Host    string            `json:"host"`
	Domain  string            `json:"domain"`
	Checks  []DiagnosticCheck `json:"checks"`
}

// TestSMTPConnection handles POST /api/smtp/test_connection.
// Performs SSRF-protected SMTP dial/TLS/AUTH verification plus MX, SPF, and DMARC
// DNS checks for the sending domain so operators diagnose delivery issues immediately.
func (as *Server) TestSMTPConnection(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		JSONResponse(w, models.Response{Success: false, Message: "Method not allowed"}, http.StatusMethodNotAllowed)
		return
	}
	var req smtpDiagRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		JSONResponse(w, models.Response{Success: false, Message: "Invalid JSON request"}, http.StatusBadRequest)
		return
	}
	smtpCfg := models.SMTP{
		Host:             strings.TrimSpace(req.Host),
		Username:         req.Username,
		Password:         req.Password,
		FromAddress:      strings.TrimSpace(req.FromAddress),
		IgnoreCertErrors: req.IgnoreCertErrors,
	}
	if err := smtpCfg.Validate(); err != nil {
		JSONResponse(w, models.Response{Success: false, Message: err.Error()}, http.StatusBadRequest)
		return
	}

	checks := make([]DiagnosticCheck, 0, 4)
	overallOK := true

	// 1. Live SMTP Dial + TLS + Auth check via SSRF-safe dialer
	start := time.Now()
	d, err := smtpCfg.GetDialer()
	if err != nil {
		overallOK = false
		checks = append(checks, DiagnosticCheck{
			Name:      "SMTP Handshake & Auth",
			Status:    "fail",
			Detail:    err.Error(),
			LatencyMs: time.Since(start).Milliseconds(),
		})
	} else {
		sender, dialErr := d.Dial()
		lat := time.Since(start).Milliseconds()
		if dialErr != nil {
			overallOK = false
			checks = append(checks, DiagnosticCheck{
				Name:      "SMTP Handshake & Auth",
				Status:    "fail",
				Detail:    dialErr.Error(),
				LatencyMs: lat,
			})
		} else {
			_ = sender.Close()
			checks = append(checks, DiagnosticCheck{
				Name:      "SMTP Handshake & Auth",
				Status:    "pass",
				Detail:    fmt.Sprintf("Connected and authenticated to %s (%dms)", smtpCfg.Host, lat),
				LatencyMs: lat,
			})
		}
	}

	// Extract sending domain for DNS deliverability checks
	domain := ""
	if parts := strings.Split(smtpCfg.FromAddress, "@"); len(parts) == 2 {
		domain = strings.TrimSpace(parts[1])
	}

	if domain != "" {
		dnsCtx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		resolver := &net.Resolver{}

		// 2. MX Record Check
		mxStart := time.Now()
		mxs, mxErr := resolver.LookupMX(dnsCtx, domain)
		if mxErr != nil || len(mxs) == 0 {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS MX Record",
				Status:    "warn",
				Detail:    fmt.Sprintf("No MX records found for %s (mail gateways may penalize sender reputation)", domain),
				LatencyMs: time.Since(mxStart).Milliseconds(),
			})
		} else {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS MX Record",
				Status:    "pass",
				Detail:    fmt.Sprintf("Found %d MX record(s), primary: %s", len(mxs), strings.TrimSuffix(mxs[0].Host, ".")),
				LatencyMs: time.Since(mxStart).Milliseconds(),
			})
		}

		// 3. SPF TXT Record Check
		spfStart := time.Now()
		txts, txtErr := resolver.LookupTXT(dnsCtx, domain)
		spfRecord := ""
		if txtErr == nil {
			for _, txt := range txts {
				if strings.HasPrefix(strings.ToLower(strings.TrimSpace(txt)), "v=spf1") {
					spfRecord = txt
					break
				}
			}
		}
		if spfRecord == "" {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS SPF Record",
				Status:    "warn",
				Detail:    fmt.Sprintf("No v=spf1 TXT record found on %s (emails may be marked as spam)", domain),
				LatencyMs: time.Since(spfStart).Milliseconds(),
			})
		} else {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS SPF Record",
				Status:    "pass",
				Detail:    spfRecord,
				LatencyMs: time.Since(spfStart).Milliseconds(),
			})
		}

		// 4. DMARC TXT Record Check
		dmarcStart := time.Now()
		dmarcTXTs, dmarcErr := resolver.LookupTXT(dnsCtx, "_dmarc."+domain)
		dmarcRecord := ""
		if dmarcErr == nil {
			for _, txt := range dmarcTXTs {
				if strings.HasPrefix(strings.ToLower(strings.TrimSpace(txt)), "v=dmarc1") {
					dmarcRecord = txt
					break
				}
			}
		}
		if dmarcRecord == "" {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS DMARC Record",
				Status:    "warn",
				Detail:    fmt.Sprintf("No DMARC record found at _dmarc.%s (recommended: v=DMARC1; p=none;)", domain),
				LatencyMs: time.Since(dmarcStart).Milliseconds(),
			})
		} else {
			checks = append(checks, DiagnosticCheck{
				Name:      "DNS DMARC Record",
				Status:    "pass",
				Detail:    dmarcRecord,
				LatencyMs: time.Since(dmarcStart).Milliseconds(),
			})
		}
	}

	JSONResponse(w, SMTPDiagnosticResponse{
		Success: overallOK,
		Host:    smtpCfg.Host,
		Domain:  domain,
		Checks:  checks,
	}, http.StatusOK)
}
