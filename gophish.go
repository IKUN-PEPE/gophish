package main

/*
gophish - Enterprise Phishing Simulation & Security Awareness Platform

The MIT License (MIT)

Copyright (c) 2013 Jordan Wright
*/
import (
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"gopkg.in/alecthomas/kingpin.v2"

	"github.com/gophish/gophish/config"
	"github.com/gophish/gophish/controllers"
	"github.com/gophish/gophish/dialer"
	"github.com/gophish/gophish/imap"
	log "github.com/gophish/gophish/logger"
	"github.com/gophish/gophish/middleware"
	"github.com/gophish/gophish/models"
	"github.com/gophish/gophish/webhook"
)

const (
	modeAll   string = "all"
	modeAdmin string = "admin"
	modePhish string = "phish"
)

var (
	configPath    = kingpin.Flag("config", "Location of config.json.").Default("./config.json").String()
	disableMailer = kingpin.Flag("disable-mailer", "Disable the mailer (for use with multi-system deployments)").Bool()
	mode          = kingpin.Flag("mode", fmt.Sprintf("Run the binary in one of the modes (%s, %s or %s)", modeAll, modeAdmin, modePhish)).
			Default("all").Enum(modeAll, modeAdmin, modePhish)
)

func main() {
	// Load the version
	versionBytes, err := os.ReadFile("./VERSION")
	if err != nil {
		log.Fatal(err)
	}
	version := strings.TrimSpace(string(versionBytes))
	kingpin.Version(version)

	// Parse the CLI flags and load the config
	kingpin.CommandLine.HelpFlag.Short('h')
	kingpin.Parse()

	// Load and validate the config (including 12-factor env overrides)
	conf, err := config.LoadConfig(*configPath)
	if err != nil {
		log.Fatal(err)
	}
	if err := conf.Validate(); err != nil {
		log.Fatalf("Invalid configuration: %v", err)
	}
	if conf.ContactAddress == "" {
		log.Warnf("No contact address has been configured.")
		log.Warnf("Please consider adding a contact_address entry in your config.json")
	}
	config.Version = version

	// Configure outbound SSRF dialer restrictions
	dialer.SetAllowedHosts(conf.AdminConf.AllowedInternalHosts)
	webhook.SetTransport(&http.Transport{
		DialContext: dialer.Dialer().DialContext,
	})

	if err = log.Setup(conf.Logging); err != nil {
		log.Fatal(err)
	}

	// Setup database connection pool & run pure-Go migrations
	if err = models.Setup(conf); err != nil {
		log.Fatal(err)
	}

	// Unlock any maillogs that may have been locked when Gophish last shut down
	if err = models.UnlockAllMailLogs(); err != nil {
		log.Fatal(err)
	}

	// Configure session cookies & CORS allowlist
	adminConfig := conf.AdminConf
	middleware.ConfigureSessionStore(adminConfig.SessionKey, adminConfig.UseTLS)
	middleware.SetCORSAllowedOrigins(adminConfig.CORSAllowedOrigins)

	// Create servers
	adminOptions := []controllers.AdminServerOption{}
	if *disableMailer {
		adminOptions = append(adminOptions, controllers.WithWorker(nil))
	}
	adminServer := controllers.NewAdminServer(adminConfig, adminOptions...)

	phishConfig := conf.PhishConf
	phishServer := controllers.NewPhishingServer(
		phishConfig,
		controllers.WithContactAddress(conf.ContactAddress),
	)

	imapMonitor := imap.NewMonitor()
	if *mode == modeAdmin || *mode == modeAll {
		go adminServer.Start()
		go imapMonitor.Start()
	}
	if *mode == modePhish || *mode == modeAll {
		go phishServer.Start()
	}

	// Handle graceful shutdown for both SIGINT (Ctrl+C) and SIGTERM (Docker/K8s/Systemd)
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt, syscall.SIGTERM)
	sig := <-c
	log.Infof("Received signal %s... Gracefully shutting down servers", sig)
	if *mode == modeAdmin || *mode == modeAll {
		if err := adminServer.Shutdown(); err != nil {
			log.Errorf("Error shutting down admin server: %v", err)
		}
		if err := imapMonitor.Shutdown(); err != nil {
			log.Errorf("Error shutting down IMAP monitor: %v", err)
		}
	}
	if *mode == modePhish || *mode == modeAll {
		if err := phishServer.Shutdown(); err != nil {
			log.Errorf("Error shutting down phishing server: %v", err)
		}
	}
	if err := models.Close(); err != nil {
		log.Errorf("Error closing database: %v", err)
	}
	log.Info("Gophish shutdown complete")
}
