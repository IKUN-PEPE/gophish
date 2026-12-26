package worker

import (
	"context"
	"sync"
	"time"

	log "github.com/gophish/gophish/logger"
	"github.com/gophish/gophish/mailer"
	"github.com/gophish/gophish/models"
	"github.com/sirupsen/logrus"
)

// Worker is an interface that defines the operations needed for a background worker
type Worker interface {
	Start()
	LaunchCampaign(c models.Campaign)
	SendTestEmail(s *models.EmailRequest) error
}

// DefaultWorker is the background worker that handles watching for new campaigns and sending emails appropriately.
type DefaultWorker struct {
	mailer       mailer.Mailer
	pollInterval time.Duration
	mu           sync.Mutex
	cancel       context.CancelFunc
}

// New creates a new worker object to handle the creation of campaigns
func New(options ...func(Worker) error) (Worker, error) {
	defaultMailer := mailer.NewMailWorker()
	w := &DefaultWorker{
		mailer:       defaultMailer,
		pollInterval: 1 * time.Minute,
	}
	for _, opt := range options {
		if err := opt(w); err != nil {
			return nil, err
		}
	}
	return w, nil
}

// WithMailer sets the mailer for a given worker.
// By default, workers use a standard, default mailworker.
func WithMailer(m mailer.Mailer) func(*DefaultWorker) error {
	return func(w *DefaultWorker) error {
		w.mailer = m
		return nil
	}
}

// processCampaigns loads maillogs scheduled to be sent before the provided
// time and sends them to the mailer.
func (w *DefaultWorker) processCampaigns(t time.Time) error {
	ms, err := models.GetQueuedMailLogs(t.UTC())
	if err != nil {
		log.Error(err)
		return err
	}
	if len(ms) == 0 {
		return nil
	}
	// Lock the MailLogs (they will be unlocked after processing)
	err = models.LockMailLogs(ms, true)
	if err != nil {
		return err
	}
	campaignCache := make(map[int64]models.Campaign)
	// Group maillogs by campaign ID to reuse SMTP connections per sending profile.
	msg := make(map[int64][]mailer.Mail)
	for _, m := range ms {
		c, ok := campaignCache[m.CampaignId]
		if !ok {
			c, err = models.GetCampaignMailContext(m.CampaignId, m.UserId)
			if err != nil {
				log.Error(err)
				_ = m.Unlock()
				continue
			}
			campaignCache[c.Id] = c
		}
		if err = m.CacheCampaign(&c); err != nil {
			log.Error(err)
			_ = m.Unlock()
			continue
		}
		msg[m.CampaignId] = append(msg[m.CampaignId], m)
	}

	// Process each campaign's batch in parallel
	for cid, msc := range msg {
		if len(msc) == 0 {
			continue
		}
		go func(cid int64, msc []mailer.Mail) {
			c := campaignCache[cid]
			if c.Status == models.CampaignQueued {
				err := c.UpdateStatus(models.CampaignInProgress)
				if err != nil {
					log.Error(err)
					return
				}
			}
			log.WithFields(logrus.Fields{
				"campaign_id": cid,
				"num_emails":  len(msc),
			}).Info("Sending emails to mailer for processing")
			w.mailer.Queue(msc)
		}(cid, msc)
	}
	return nil
}

// Start launches the worker to poll the database every minute for any pending maillogs
// that need to be processed, supporting clean cancellation via Shutdown().
func (w *DefaultWorker) Start() {
	log.Info("Background Worker Started Successfully - Waiting for Campaigns")
	ctx, cancel := context.WithCancel(context.Background())
	w.mu.Lock()
	w.cancel = cancel
	interval := w.pollInterval
	if interval <= 0 {
		interval = 1 * time.Minute
	}
	w.mu.Unlock()

	go w.mailer.Start(ctx)

	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Info("Background Worker Stopped")
			return
		case t := <-ticker.C:
			if err := w.processCampaigns(t); err != nil {
				log.Error(err)
			}
		}
	}
}

// Shutdown gracefully stops the polling loop and cancels in-flight mailer workers.
func (w *DefaultWorker) Shutdown() {
	w.mu.Lock()
	cancel := w.cancel
	w.cancel = nil
	w.mu.Unlock()
	if cancel != nil {
		cancel()
	}
}

// LaunchCampaign starts a campaign
func (w *DefaultWorker) LaunchCampaign(c models.Campaign) {
	ms, err := models.GetMailLogsByCampaign(c.Id)
	if err != nil {
		log.Error(err)
		return
	}
	if len(ms) == 0 {
		return
	}
	if err := models.LockMailLogs(ms, true); err != nil {
		log.Error(err)
		return
	}
	mailEntries := make([]mailer.Mail, 0, len(ms))
	currentTime := time.Now().UTC()
	campaignMailCtx, err := models.GetCampaignMailContext(c.Id, c.UserId)
	if err != nil {
		log.Error(err)
		_ = models.LockMailLogs(ms, false)
		return
	}
	for _, m := range ms {
		// Only send the emails scheduled to be sent immediately; future ones stay queued.
		if m.SendDate.After(currentTime) {
			_ = m.Unlock()
			continue
		}
		if err = m.CacheCampaign(&campaignMailCtx); err != nil {
			log.Error(err)
			_ = m.Unlock()
			continue
		}
		mailEntries = append(mailEntries, m)
	}
	if len(mailEntries) == 0 {
		return
	}
	w.mailer.Queue(mailEntries)
}

// SendTestEmail sends a test email
func (w *DefaultWorker) SendTestEmail(s *models.EmailRequest) error {
	go func() {
		ms := []mailer.Mail{s}
		w.mailer.Queue(ms)
	}()
	return <-s.ErrorChan
}
