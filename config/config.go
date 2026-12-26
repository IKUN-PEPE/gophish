package config

import (
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"

	log "github.com/gophish/gophish/logger"
)

// AdminServer represents the Admin server configuration details
type AdminServer struct {
	ListenURL            string   `json:"listen_url"`
	UseTLS               bool     `json:"use_tls"`
	CertPath             string   `json:"cert_path"`
	KeyPath              string   `json:"key_path"`
	CSRFKey              string   `json:"csrf_key"`
	SessionKey           string   `json:"session_key,omitempty"`
	AllowedInternalHosts []string `json:"allowed_internal_hosts"`
	TrustedOrigins       []string `json:"trusted_origins"`
	CORSAllowedOrigins   []string `json:"cors_allowed_origins,omitempty"`
	MaxBodyBytes         int64    `json:"max_body_bytes,omitempty"`
}

// PhishServer represents the Phish server configuration details
type PhishServer struct {
	ListenURL string `json:"listen_url"`
	UseTLS    bool   `json:"use_tls"`
	CertPath  string `json:"cert_path"`
	KeyPath   string `json:"key_path"`
}

// Config represents the configuration information.
type Config struct {
	AdminConf      AdminServer `json:"admin_server"`
	PhishConf      PhishServer `json:"phish_server"`
	DBName         string      `json:"db_name"`
	DBPath         string      `json:"db_path"`
	DBSSLCaPath    string      `json:"db_sslca_path"`
	MigrationsPath string      `json:"migrations_prefix"`
	TestFlag       bool        `json:"test_flag"`
	ContactAddress string      `json:"contact_address"`
	Logging        *log.Config `json:"logging"`
}

// Version contains the current gophish version
var Version = ""

// ServerName is the server type that is returned in the transparency response.
const ServerName = "gophish"

// LoadConfig loads the configuration from the specified filepath and applies
// any 12-factor environment variable overrides.
func LoadConfig(filepath string) (*Config, error) {
	configFile, err := os.ReadFile(filepath)
	if err != nil {
		return nil, err
	}
	cfg := &Config{}
	err = json.Unmarshal(configFile, cfg)
	if err != nil {
		return nil, err
	}
	if cfg.Logging == nil {
		cfg.Logging = &log.Config{}
	}
	cfg.ApplyEnvOverrides()
	// Choosing the migrations directory based on the database used.
	cfg.MigrationsPath = cfg.MigrationsPath + cfg.DBName
	// Explicitly set the TestFlag to false to prevent config.json overrides
	cfg.TestFlag = false
	return cfg, nil
}

// Validate checks essential configuration fields at startup so operators fail fast
// with actionable diagnostics instead of obscure runtime errors.
func (c *Config) Validate() error {
	if strings.TrimSpace(c.AdminConf.ListenURL) == "" {
		return fmt.Errorf("admin_server.listen_url must be configured")
	}
	if strings.TrimSpace(c.PhishConf.ListenURL) == "" {
		return fmt.Errorf("phish_server.listen_url must be configured")
	}
	if c.DBName != "sqlite3" && c.DBName != "mysql" {
		return fmt.Errorf("unsupported db_name %q: must be 'sqlite3' or 'mysql'", c.DBName)
	}
	if strings.TrimSpace(c.DBPath) == "" {
		return fmt.Errorf("db_path must be configured")
	}
	if c.AdminConf.UseTLS && (strings.TrimSpace(c.AdminConf.CertPath) == "" || strings.TrimSpace(c.AdminConf.KeyPath) == "") {
		return fmt.Errorf("admin_server.cert_path and key_path must be configured when use_tls is true")
	}
	if c.PhishConf.UseTLS && (strings.TrimSpace(c.PhishConf.CertPath) == "" || strings.TrimSpace(c.PhishConf.KeyPath) == "") {
		return fmt.Errorf("phish_server.cert_path and key_path must be configured when use_tls is true")
	}
	return nil
}

// ApplyEnvOverrides overlays standard environment variables onto the loaded config.
// Supports both GOPHISH_* canonical names and legacy Docker run.sh variable names.
func (c *Config) ApplyEnvOverrides() {
	if c.Logging == nil {
		c.Logging = &log.Config{}
	}
	if v, ok := firstEnv("GOPHISH_ADMIN_LISTEN_URL", "ADMIN_LISTEN_URL"); ok {
		c.AdminConf.ListenURL = v
	}
	if v, ok := firstBoolEnv("GOPHISH_ADMIN_USE_TLS", "ADMIN_USE_TLS"); ok {
		c.AdminConf.UseTLS = v
	}
	if v, ok := firstEnv("GOPHISH_ADMIN_CERT_PATH", "ADMIN_CERT_PATH"); ok {
		c.AdminConf.CertPath = v
	}
	if v, ok := firstEnv("GOPHISH_ADMIN_KEY_PATH", "ADMIN_KEY_PATH"); ok {
		c.AdminConf.KeyPath = v
	}
	if v, ok := firstEnv("GOPHISH_ADMIN_CSRF_KEY"); ok {
		c.AdminConf.CSRFKey = v
	}
	if v, ok := firstEnv("GOPHISH_ADMIN_SESSION_KEY"); ok {
		c.AdminConf.SessionKey = v
	}
	if v, ok := firstCSVEnv("GOPHISH_ADMIN_TRUSTED_ORIGINS", "ADMIN_TRUSTED_ORIGINS"); ok {
		c.AdminConf.TrustedOrigins = v
	}
	if v, ok := firstCSVEnv("GOPHISH_ADMIN_CORS_ORIGINS"); ok {
		c.AdminConf.CORSAllowedOrigins = v
	}
	if v, ok := firstCSVEnv("GOPHISH_ALLOWED_INTERNAL_HOSTS"); ok {
		c.AdminConf.AllowedInternalHosts = v
	}

	if v, ok := firstEnv("GOPHISH_PHISH_LISTEN_URL", "PHISH_LISTEN_URL"); ok {
		c.PhishConf.ListenURL = v
	}
	if v, ok := firstBoolEnv("GOPHISH_PHISH_USE_TLS", "PHISH_USE_TLS"); ok {
		c.PhishConf.UseTLS = v
	}
	if v, ok := firstEnv("GOPHISH_PHISH_CERT_PATH", "PHISH_CERT_PATH"); ok {
		c.PhishConf.CertPath = v
	}
	if v, ok := firstEnv("GOPHISH_PHISH_KEY_PATH", "PHISH_KEY_PATH"); ok {
		c.PhishConf.KeyPath = v
	}

	if v, ok := firstEnv("GOPHISH_DB_NAME", "DB_NAME"); ok {
		c.DBName = v
	}
	if v, ok := firstEnv("GOPHISH_DB_PATH", "DB_FILE_PATH"); ok {
		c.DBPath = v
	}
	if v, ok := firstEnv("GOPHISH_DB_SSLCA_PATH"); ok {
		c.DBSSLCaPath = v
	}
	if v, ok := firstEnv("GOPHISH_CONTACT_ADDRESS", "CONTACT_ADDRESS"); ok {
		c.ContactAddress = v
	}
	if v, ok := firstEnv("GOPHISH_LOG_LEVEL"); ok {
		c.Logging.Level = v
	}
	if v, ok := firstEnv("GOPHISH_LOG_FILENAME"); ok {
		c.Logging.Filename = v
	}
	if v, ok := firstEnv("GOPHISH_LOG_FORMAT"); ok {
		c.Logging.Format = v
	}
}

func firstEnv(keys ...string) (string, bool) {
	for _, k := range keys {
		if val, ok := os.LookupEnv(k); ok && strings.TrimSpace(val) != "" {
			return strings.TrimSpace(val), true
		}
	}
	return "", false
}

func firstBoolEnv(keys ...string) (bool, bool) {
	if raw, ok := firstEnv(keys...); ok {
		if parsed, err := strconv.ParseBool(raw); err == nil {
			return parsed, true
		}
	}
	return false, false
}

func firstCSVEnv(keys ...string) ([]string, bool) {
	if raw, ok := firstEnv(keys...); ok {
		parts := strings.Split(raw, ",")
		out := make([]string, 0, len(parts))
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				out = append(out, trimmed)
			}
		}
		return out, true
	}
	return nil, false
}
