package api

import (
	"net/http"
	"runtime"
	"time"

	"github.com/gophish/gophish/config"
	"github.com/gophish/gophish/models"
)

var serverStartTime = time.Now().UTC()

// SystemStatusResponse exposes operational telemetry for administrators and monitoring tools.
type SystemStatusResponse struct {
	Status        string              `json:"status"`
	Version       string              `json:"version"`
	UptimeSeconds int64               `json:"uptime_seconds"`
	StartedAt     time.Time           `json:"started_at"`
	GoVersion     string              `json:"go_version"`
	OS            string              `json:"os"`
	Arch          string              `json:"arch"`
	Goroutines    int                 `json:"goroutines"`
	MemoryAllocMB float64             `json:"memory_alloc_mb"`
	DatabaseOK    bool                `json:"database_ok"`
	Counts        models.SystemCounts `json:"counts"`
}

// SystemStatus handles GET /api/system/status (admin-only).
func (as *Server) SystemStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		JSONResponse(w, models.Response{Success: false, Message: "Method not allowed"}, http.StatusMethodNotAllowed)
		return
	}
	var mem runtime.MemStats
	runtime.ReadMemStats(&mem)
	dbOK := models.Ping() == nil
	counts, _ := models.GetSystemCounts()

	status := "healthy"
	if !dbOK {
		status = "degraded"
	}

	JSONResponse(w, SystemStatusResponse{
		Status:        status,
		Version:       config.Version,
		UptimeSeconds: int64(time.Since(serverStartTime).Seconds()),
		StartedAt:     serverStartTime,
		GoVersion:     runtime.Version(),
		OS:            runtime.GOOS,
		Arch:          runtime.GOARCH,
		Goroutines:    runtime.NumGoroutine(),
		MemoryAllocMB: float64(mem.Alloc) / (1024 * 1024),
		DatabaseOK:    dbOK,
		Counts:        counts,
	}, http.StatusOK)
}
