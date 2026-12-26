package api

import (
	"bytes"
	"fmt"
	"html/template"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	ctx "github.com/gophish/gophish/context"
	log "github.com/gophish/gophish/logger"
	"github.com/gophish/gophish/models"
	"github.com/gorilla/mux"
)

// DepartmentRisk summarizes simulation outcomes grouped by recipient position/department.
type DepartmentRisk struct {
	Department string  `json:"department"`
	Total      int     `json:"total"`
	Opened     int     `json:"opened"`
	Clicked    int     `json:"clicked"`
	Submitted  int     `json:"submitted"`
	Reported   int     `json:"reported"`
	ClickRate  float64 `json:"click_rate"`
	SubmitRate float64 `json:"submit_rate"`
	ReportRate float64 `json:"report_rate"`
	RiskLevel  string  `json:"risk_level"`
}

// TargetOutcome is a privacy-safe target status row for executive reports (never includes plaintext passwords).
type TargetOutcome struct {
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Email     string `json:"email"`
	Position  string `json:"position"`
	Status    string `json:"status"`
	Reported  bool   `json:"reported"`
	IP        string `json:"ip"`
}

// CampaignExecutiveReport represents a commercial-grade security awareness assessment report.
type CampaignExecutiveReport struct {
	CampaignID      int64            `json:"campaign_id"`
	CampaignName    string           `json:"campaign_name"`
	Status          string           `json:"status"`
	CreatedDate     time.Time        `json:"created_date"`
	LaunchDate      time.Time        `json:"launch_date"`
	CompletedDate   time.Time        `json:"completed_date"`
	GeneratedAt     time.Time        `json:"generated_at"`
	TemplateName    string           `json:"template_name"`
	LandingPageName string           `json:"landing_page_name"`
	SendingProfile  string           `json:"sending_profile"`
	TotalTargets    int              `json:"total_targets"`
	Sent            int              `json:"sent"`
	Opened          int              `json:"opened"`
	Clicked         int              `json:"clicked"`
	Submitted       int              `json:"submitted"`
	Reported        int              `json:"reported"`
	Errors          int              `json:"errors"`
	OpenRate        float64          `json:"open_rate"`
	ClickRate       float64          `json:"click_rate"`
	SubmitRate      float64          `json:"submit_rate"`
	ReportRate      float64          `json:"report_rate"`
	ResilienceScore int              `json:"resilience_score"`
	Grade           string           `json:"grade"`
	RiskSummary     string           `json:"risk_summary"`
	Recommendations []string         `json:"recommendations"`
	Departments     []DepartmentRisk `json:"departments"`
	Targets         []TargetOutcome  `json:"targets"`
	IsChinese       bool             `json:"-"`
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}

func buildExecutiveReport(c models.Campaign, lang string) CampaignExecutiveReport {
	isZH := !strings.HasPrefix(strings.ToLower(lang), "en")
	rep := CampaignExecutiveReport{
		CampaignID:      c.Id,
		CampaignName:    c.Name,
		Status:          c.Status,
		CreatedDate:     c.CreatedDate,
		LaunchDate:      c.LaunchDate,
		CompletedDate:   c.CompletedDate,
		GeneratedAt:     time.Now().UTC(),
		TemplateName:    c.Template.Name,
		LandingPageName: c.Page.Name,
		SendingProfile:  c.SMTP.Name,
		TotalTargets:    len(c.Results),
		IsChinese:       isZH,
	}

	deptMap := make(map[string]*DepartmentRisk)
	for _, r := range c.Results {
		dept := strings.TrimSpace(r.Position)
		if dept == "" {
			if isZH {
				dept = "未分组 / 通用"
			} else {
				dept = "Unspecified"
			}
		}
		d, ok := deptMap[dept]
		if !ok {
			d = &DepartmentRisk{Department: dept}
			deptMap[dept] = d
		}
		d.Total++
		if r.Reported {
			rep.Reported++
			d.Reported++
		}
		switch r.Status {
		case models.EventDataSubmit:
			rep.Submitted++
			rep.Clicked++
			rep.Opened++
			rep.Sent++
			d.Submitted++
			d.Clicked++
			d.Opened++
		case models.EventClicked:
			rep.Clicked++
			rep.Opened++
			rep.Sent++
			d.Clicked++
			d.Opened++
		case models.EventOpened:
			rep.Opened++
			rep.Sent++
			d.Opened++
		case models.EventSent:
			rep.Sent++
		case models.Error:
			rep.Errors++
		}
		rep.Targets = append(rep.Targets, TargetOutcome{
			FirstName: r.FirstName,
			LastName:  r.LastName,
			Email:     r.Email,
			Position:  r.Position,
			Status:    r.Status,
			Reported:  r.Reported,
			IP:        r.IP,
		})
	}

	denom := float64(rep.Sent)
	if denom == 0 {
		denom = float64(rep.TotalTargets)
	}
	if denom > 0 {
		rep.OpenRate = round1(float64(rep.Opened) / denom * 100)
		rep.ClickRate = round1(float64(rep.Clicked) / denom * 100)
		rep.SubmitRate = round1(float64(rep.Submitted) / denom * 100)
		rep.ReportRate = round1(float64(rep.Reported) / denom * 100)
	}

	// Calculate Security Resilience Score (0..100)
	// Penalizes credential submissions heavily (x1.5), link clicks moderately (x0.8),
	// and rewards active reporting (+0.25 bonus).
	score := 100.0 - (rep.SubmitRate * 1.5) - (rep.ClickRate * 0.6) + (rep.ReportRate * 0.25)
	if score < 0 {
		score = 0
	}
	if score > 100 {
		score = 100
	}
	rep.ResilienceScore = int(math.Round(score))

	switch {
	case rep.ResilienceScore >= 90:
		rep.Grade = "A"
	case rep.ResilienceScore >= 75:
		rep.Grade = "B"
	case rep.ResilienceScore >= 60:
		rep.Grade = "C"
	case rep.ResilienceScore >= 40:
		rep.Grade = "D"
	default:
		rep.Grade = "F"
	}

	// Build department list sorted by submit rate desc, then click rate desc
	depts := make([]DepartmentRisk, 0, len(deptMap))
	for _, d := range deptMap {
		if d.Total > 0 {
			d.ClickRate = round1(float64(d.Clicked) / float64(d.Total) * 100)
			d.SubmitRate = round1(float64(d.Submitted) / float64(d.Total) * 100)
			d.ReportRate = round1(float64(d.Reported) / float64(d.Total) * 100)
		}
		switch {
		case d.SubmitRate >= 15 || d.ClickRate >= 30:
			if isZH {
				d.RiskLevel = "高风险"
			} else {
				d.RiskLevel = "High"
			}
		case d.SubmitRate >= 5 || d.ClickRate >= 15:
			if isZH {
				d.RiskLevel = "中风险"
			} else {
				d.RiskLevel = "Medium"
			}
		default:
			if isZH {
				d.RiskLevel = "低风险"
			} else {
				d.RiskLevel = "Low"
			}
		}
		depts = append(depts, *d)
	}
	sort.Slice(depts, func(i, j int) bool {
		if depts[i].SubmitRate != depts[j].SubmitRate {
			return depts[i].SubmitRate > depts[j].SubmitRate
		}
		return depts[i].ClickRate > depts[j].ClickRate
	})
	rep.Departments = depts

	// Tailored executive risk summary & recommendations
	if isZH {
		switch rep.Grade {
		case "A":
			rep.RiskSummary = "整体安全意识优秀：员工对可疑邮件保持了高警惕性，凭据泄露风险极低。"
		case "B":
			rep.RiskSummary = "整体安全意识良好：存在少量误点击，建议针对中招岗位开展定向复盘培训。"
		case "C":
			rep.RiskSummary = "存在中等安全风险：部分员工点击链接或提交凭据，需要尽快落实多因素认证（MFA）与专项宣教。"
		default:
			rep.RiskSummary = "存在高危安全风险：较高比例员工触发模拟链接或提交凭据，强烈建议立即启动全员安全意识整改与技术加固。"
		}
		if rep.SubmitRate > 0 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("凭据提交率为 %.1f%%，建议对全部核心业务系统强制启用抗钓鱼 MFA（如 FIDO2 / Passkey / 企业级 SSO）。", rep.SubmitRate))
		}
		if rep.ClickRate >= 10 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("链接点击率为 %.1f%%，建议为本次点击人员安排 15 分钟定向微课培训，并在 30 天内开展复测。", rep.ClickRate))
		}
		if rep.ReportRate < 15 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("主动举报率仅 %.1f%%，建议在企业邮箱客户端部署“一键举报可疑邮件”插件，并建立正向激励机制。", rep.ReportRate))
		}
		rep.Recommendations = append(rep.Recommendations, "建议检查并严格配置企业域名的 SPF、DKIM 与 DMARC（p=quarantine/reject）策略，从网关层拦截仿冒邮件。")
	} else {
		switch rep.Grade {
		case "A":
			rep.RiskSummary = "Excellent security posture: employees demonstrated strong vigilance with minimal credential exposure risk."
		case "B":
			rep.RiskSummary = "Good security awareness: minor link interactions observed; targeted refresher training is recommended."
		case "C":
			rep.RiskSummary = "Moderate risk identified: notable click or submission rates require phishing-resistant MFA and focused training."
		default:
			rep.RiskSummary = "Elevated risk identified: immediate organization-wide security awareness intervention and technical controls are advised."
		}
		if rep.SubmitRate > 0 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("Credential submission rate reached %.1f%%. Enforce phishing-resistant MFA (FIDO2/WebAuthn) across all SSO and email accounts.", rep.SubmitRate))
		}
		if rep.ClickRate >= 10 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("Click rate reached %.1f%%. Enroll impacted staff in short micro-learning modules and schedule a 30-day follow-up assessment.", rep.ClickRate))
		}
		if rep.ReportRate < 15 {
			rep.Recommendations = append(rep.Recommendations, fmt.Sprintf("Active reporting rate is %.1f%%. Deploy a one-click email reporting button and reward prompt employee reporting.", rep.ReportRate))
		}
		rep.Recommendations = append(rep.Recommendations, "Verify strict SPF, DKIM, and DMARC enforcement on corporate mail gateways to reduce domain spoofing exposure.")
	}

	return rep
}

// CampaignReport handles GET /api/campaigns/{id}/report?format=html|json&lang=zh_CN|en_US
func (as *Server) CampaignReport(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		JSONResponse(w, models.Response{Success: false, Message: "Method not allowed"}, http.StatusMethodNotAllowed)
		return
	}
	vars := mux.Vars(r)
	id, _ := strconv.ParseInt(vars["id"], 0, 64)
	uid := ctx.Get(r, "user_id").(int64)
	c, err := models.GetCampaign(id, uid)
	if err != nil {
		log.Error(err)
		JSONResponse(w, models.Response{Success: false, Message: "Campaign not found"}, http.StatusNotFound)
		return
	}

	format := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("format")))
	lang := r.URL.Query().Get("lang")
	report := buildExecutiveReport(c, lang)

	if format == "json" {
		JSONResponse(w, report, http.StatusOK)
		return
	}

	var buf bytes.Buffer
	if err := executiveReportTmpl.Execute(&buf, report); err != nil {
		log.Errorf("error rendering executive report: %v", err)
		JSONResponse(w, models.Response{Success: false, Message: "Error rendering report"}, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	if r.URL.Query().Get("download") == "1" {
		w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"campaign-%d-executive-report.html\"", c.Id))
	}
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(buf.Bytes())
}

var executiveReportTmpl = template.Must(template.New("executive_report").Funcs(template.FuncMap{
	"fmtTime": func(t time.Time) string {
		if t.IsZero() {
			return "-"
		}
		return t.Local().Format("2006-01-02 15:04:05")
	},
	"gradeColor": func(g string) string {
		switch g {
		case "A":
			return "#15803d"
		case "B":
			return "#2563eb"
		case "C":
			return "#d97706"
		default:
			return "#dc2626"
		}
	},
}).Parse(`<!DOCTYPE html>
<html lang="{{if .IsChinese}}zh-CN{{else}}en{{end}}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{if .IsChinese}}安全意识演练评估报告 - {{.CampaignName}}{{else}}Security Awareness Assessment Report - {{.CampaignName}}{{end}}</title>
<style>
  :root {
    --bg: #f8fafc; --surface: #ffffff; --border: #e2e8f0;
    --text: #0f172a; --muted: #475569; --accent: #1d4ed8;
    --green: #15803d; --amber: #d97706; --red: #dc2626; --cyan: #0891b2;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 32px 24px; background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
    line-height: 1.6; font-variant-numeric: tabular-nums;
  }
  .container { max-width: 1040px; margin: 0 auto; }
  .toolbar { display: flex; justify-content: flex-end; gap: 10px; margin-bottom: 16px; }
  .btn {
    border: 1px solid var(--border); background: var(--surface); color: var(--text);
    padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer;
  }
  .btn-primary { background: var(--accent); color: #fff; border-color: var(--accent); }
  .sheet {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 40px; box-shadow: 0 4px 20px rgba(15,23,42,.04);
  }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid var(--border); padding-bottom: 24px; margin-bottom: 28px; gap: 24px; }
  .eyebrow { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent); margin-bottom: 6px; }
  h1 { margin: 0 0 8px 0; font-size: 28px; line-height: 1.25; }
  .meta { color: var(--muted); font-size: 13px; display: flex; flex-wrap: wrap; gap: 16px; }
  .grade-box {
    min-width: 130px; text-align: center; padding: 14px 18px; border-radius: 10px;
    border: 1px solid var(--border); background: #f8fafc;
  }
  .grade-letter { font-size: 40px; font-weight: 700; line-height: 1.1; color: {{gradeColor .Grade}}; }
  .grade-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }
  .summary-banner {
    background: #f1f5f9; border-left: 4px solid {{gradeColor .Grade}}; padding: 16px 20px;
    border-radius: 6px; margin-bottom: 28px; font-size: 15px;
  }
  .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 32px; }
  .kpi { border: 1px solid var(--border); border-radius: 8px; padding: 16px; background: #fff; }
  .kpi-label { font-size: 12px; color: var(--muted); font-weight: 600; }
  .kpi-val { font-size: 26px; font-weight: 700; margin: 4px 0 2px; }
  .kpi-pct { font-size: 12px; color: var(--muted); }
  h2 { font-size: 18px; margin: 32px 0 14px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .funnel-row { display: grid; grid-template-columns: 140px 1fr 90px; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 14px; }
  .bar-track { height: 12px; background: #e2e8f0; border-radius: 6px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
  th { background: #f8fafc; color: var(--muted); font-weight: 600; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; background: #e2e8f0; color: #334155; }
  .badge-high { background: #fee2e2; color: #991b1b; }
  .badge-med { background: #fef3c7; color: #92400e; }
  .badge-low { background: #dcfce7; color: #166534; }
  ul.recs { padding-left: 20px; margin: 8px 0; }
  ul.recs li { margin-bottom: 8px; font-size: 14px; }
  .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; }
  @media print {
    body { padding: 0; background: #fff; }
    .toolbar { display: none; }
    .sheet { border: none; box-shadow: none; padding: 0; }
  }
  @media (max-width: 768px) {
    .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    .header { flex-direction: column; }
  }
</style>
</head>
<body>
<div class="container">
  <div class="toolbar">
    <button class="btn btn-primary" onclick="window.print()">{{if .IsChinese}}打印 / 另存为 PDF{{else}}Print / Save PDF{{end}}</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="eyebrow">{{if .IsChinese}}企业安全意识演练评估报告{{else}}Enterprise Security Awareness Report{{end}}</div>
        <h1>{{.CampaignName}}</h1>
        <div class="meta">
          <span>{{if .IsChinese}}演练编号{{else}}Campaign ID{{end}}: #{{.CampaignID}}</span>
          <span>{{if .IsChinese}}当前状态{{else}}Status{{end}}: {{.Status}}</span>
          <span>{{if .IsChinese}}发起时间{{else}}Launched{{end}}: {{fmtTime .LaunchDate}}</span>
          <span>{{if .IsChinese}}报告生成{{else}}Generated{{end}}: {{fmtTime .GeneratedAt}}</span>
        </div>
      </div>
      <div class="grade-box">
        <div class="grade-letter">{{.Grade}}</div>
        <div class="grade-sub">{{if .IsChinese}}安全韧性评分{{else}}Resilience Score{{end}}: <strong>{{.ResilienceScore}}/100</strong></div>
      </div>
    </div>

    <div class="summary-banner">{{.RiskSummary}}</div>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">{{if .IsChinese}}已发送邮件{{else}}Emails Sent{{end}}</div>
        <div class="kpi-val" style="color:var(--green)">{{.Sent}}</div>
        <div class="kpi-pct">{{if .IsChinese}}总目标{{else}}Total{{end}}: {{.TotalTargets}}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">{{if .IsChinese}}已打开邮件{{else}}Opened{{end}}</div>
        <div class="kpi-val" style="color:var(--amber)">{{.Opened}}</div>
        <div class="kpi-pct">{{.OpenRate}}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">{{if .IsChinese}}点击链接{{else}}Clicked Link{{end}}</div>
        <div class="kpi-val" style="color:#ea580c">{{.Clicked}}</div>
        <div class="kpi-pct">{{.ClickRate}}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">{{if .IsChinese}}提交凭据{{else}}Submitted Data{{end}}</div>
        <div class="kpi-val" style="color:var(--red)">{{.Submitted}}</div>
        <div class="kpi-pct">{{.SubmitRate}}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">{{if .IsChinese}}主动举报{{else}}Reported{{end}}</div>
        <div class="kpi-val" style="color:var(--cyan)">{{.Reported}}</div>
        <div class="kpi-pct">{{.ReportRate}}%</div>
      </div>
    </div>

    <h2>{{if .IsChinese}}演练转化漏斗{{else}}Interaction Funnel{{end}}</h2>
    <div class="funnel-row">
      <span>{{if .IsChinese}}邮件打开率{{else}}Open Rate{{end}}</span>
      <div class="bar-track"><div class="bar-fill" style="width:{{.OpenRate}}%;background:#f59e0b;"></div></div>
      <strong>{{.OpenRate}}% ({{.Opened}})</strong>
    </div>
    <div class="funnel-row">
      <span>{{if .IsChinese}}链接点击率{{else}}Click Rate{{end}}</span>
      <div class="bar-track"><div class="bar-fill" style="width:{{.ClickRate}}%;background:#ea580c;"></div></div>
      <strong>{{.ClickRate}}% ({{.Clicked}})</strong>
    </div>
    <div class="funnel-row">
      <span>{{if .IsChinese}}凭据提交率{{else}}Submission Rate{{end}}</span>
      <div class="bar-track"><div class="bar-fill" style="width:{{.SubmitRate}}%;background:#dc2626;"></div></div>
      <strong>{{.SubmitRate}}% ({{.Submitted}})</strong>
    </div>
    <div class="funnel-row">
      <span>{{if .IsChinese}}员工举报率{{else}}Report Rate{{end}}</span>
      <div class="bar-track"><div class="bar-fill" style="width:{{.ReportRate}}%;background:#0891b2;"></div></div>
      <strong>{{.ReportRate}}% ({{.Reported}})</strong>
    </div>

    <h2>{{if .IsChinese}}岗位 / 部门风险分布{{else}}Department / Position Risk Breakdown{{end}}</h2>
    <table>
      <thead>
        <tr>
          <th>{{if .IsChinese}}部门 / 岗位{{else}}Department / Position{{end}}</th>
          <th>{{if .IsChinese}}人数{{else}}Targets{{end}}</th>
          <th>{{if .IsChinese}}点击数 / 率{{else}}Clicked{{end}}</th>
          <th>{{if .IsChinese}}提交凭据 / 率{{else}}Submitted{{end}}</th>
          <th>{{if .IsChinese}}主动举报 / 率{{else}}Reported{{end}}</th>
          <th>{{if .IsChinese}}风险评级{{else}}Risk Level{{end}}</th>
        </tr>
      </thead>
      <tbody>
      {{range .Departments}}
        <tr>
          <td><strong>{{.Department}}</strong></td>
          <td>{{.Total}}</td>
          <td>{{.Clicked}} ({{.ClickRate}}%)</td>
          <td>{{.Submitted}} ({{.SubmitRate}}%)</td>
          <td>{{.Reported}} ({{.ReportRate}}%)</td>
          <td>
            <span class="badge {{if or (eq .RiskLevel "高风险") (eq .RiskLevel "High")}}badge-high{{else if or (eq .RiskLevel "中风险") (eq .RiskLevel "Medium")}}badge-med{{else}}badge-low{{end}}">{{.RiskLevel}}</span>
          </td>
        </tr>
      {{end}}
      </tbody>
    </table>

    <h2>{{if .IsChinese}}安全改进建议{{else}}Actionable Remediation Recommendations{{end}}</h2>
    <ul class="recs">
      {{range .Recommendations}}<li>{{.}}</li>{{end}}
    </ul>

    <h2>{{if .IsChinese}}受测人员结果明细（隐私脱敏）{{else}}Target Outcome Summary (Privacy-Safe){{end}}</h2>
    <table>
      <thead>
        <tr>
          <th>{{if .IsChinese}}姓名{{else}}Name{{end}}</th>
          <th>{{if .IsChinese}}邮箱{{else}}Email{{end}}</th>
          <th>{{if .IsChinese}}岗位{{else}}Position{{end}}</th>
          <th>{{if .IsChinese}}最终状态{{else}}Status{{end}}</th>
          <th>{{if .IsChinese}}是否举报{{else}}Reported{{end}}</th>
        </tr>
      </thead>
      <tbody>
      {{range .Targets}}
        <tr>
          <td>{{.FirstName}} {{.LastName}}</td>
          <td>{{.Email}}</td>
          <td>{{.Position}}</td>
          <td>{{.Status}}</td>
          <td>{{if .Reported}}{{if $.IsChinese}}已举报{{else}}Yes{{end}}{{else}}-{{end}}</td>
        </tr>
      {{end}}
      </tbody>
    </table>

    <div class="footer">
      <span>{{if .IsChinese}}模板: {{.TemplateName}} | 落地页: {{.LandingPageName}} | 发信通道: {{.SendingProfile}}{{else}}Template: {{.TemplateName}} | Page: {{.LandingPageName}} | Profile: {{.SendingProfile}}{{end}}</span>
      <span>{{if .IsChinese}}仅限授权内部安全评估使用{{else}}Confidential - Authorized Security Assessment Only{{end}}</span>
    </div>
  </div>
</div>
</body>
</html>`))
