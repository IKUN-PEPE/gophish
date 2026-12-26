package util

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/csv"
	"encoding/pem"
	"fmt"
	"io"
	"math/big"
	"net"
	"net/http"
	"net/mail"
	"os"
	"regexp"
	"strings"
	"time"

	log "github.com/gophish/gophish/logger"
	"github.com/gophish/gophish/models"
	"github.com/jordan-wright/email"
)

var (
	firstNameRegex = regexp.MustCompile(`(?i)first[\s_-]*name`)
	lastNameRegex  = regexp.MustCompile(`(?i)last[\s_-]*name`)
	emailRegex     = regexp.MustCompile(`(?i)email`)
	positionRegex  = regexp.MustCompile(`(?i)position`)
)

// ParseMail takes in an HTTP Request and returns an Email object
func ParseMail(r *http.Request) (email.Email, error) {
	e := email.Email{}
	m, err := mail.ReadMessage(r.Body)
	if err != nil {
		return e, err
	}
	body, err := io.ReadAll(m.Body)
	if err != nil {
		return e, err
	}
	e.HTML = body
	return e, nil
}

// parseCSVPart reads target rows from a single multipart CSV part.
// Strips UTF-8 BOM so Excel-exported Chinese/Windows CSV files parse cleanly.
func parseCSVPart(r io.Reader) ([]models.Target, error) {
	ts := []models.Target{}
	reader := csv.NewReader(r)
	reader.TrimLeadingSpace = true
	reader.FieldsPerRecord = -1 // Allow rows with trailing/missing optional columns
	record, err := reader.Read()
	if err == io.EOF {
		return ts, nil
	}
	if err != nil {
		return ts, err
	}
	if len(record) > 0 {
		record[0] = strings.TrimPrefix(record[0], "\xef\xbb\xbf")
	}
	fi, li, ei, pi := -1, -1, -1, -1
	for i, v := range record {
		v = strings.TrimSpace(v)
		switch {
		case firstNameRegex.MatchString(v):
			fi = i
		case lastNameRegex.MatchString(v):
			li = i
		case emailRegex.MatchString(v):
			ei = i
		case positionRegex.MatchString(v):
			pi = i
		}
	}
	if fi == -1 && li == -1 && ei == -1 && pi == -1 {
		return ts, nil
	}
	for {
		record, err := reader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			log.Warnf("skipping malformed CSV row: %v", err)
			continue
		}
		fn, ln, ea, ps := "", "", "", ""
		if fi != -1 && len(record) > fi {
			fn = strings.TrimSpace(record[fi])
		}
		if li != -1 && len(record) > li {
			ln = strings.TrimSpace(record[li])
		}
		if ei != -1 && len(record) > ei {
			rawEmail := strings.TrimSpace(record[ei])
			if rawEmail == "" {
				continue
			}
			csvEmail, err := mail.ParseAddress(rawEmail)
			if err != nil {
				continue
			}
			ea = csvEmail.Address
		}
		if pi != -1 && len(record) > pi {
			ps = strings.TrimSpace(record[pi])
		}
		ts = append(ts, models.Target{
			BaseRecipient: models.BaseRecipient{
				FirstName: fn,
				LastName:  ln,
				Email:     ea,
				Position:  ps,
			},
		})
	}
	return ts, nil
}

// ParseCSV contains the logic to parse the user provided csv file containing Target entries
func ParseCSV(r *http.Request) ([]models.Target, error) {
	mr, err := r.MultipartReader()
	ts := []models.Target{}
	if err != nil {
		return ts, err
	}
	for {
		part, err := mr.NextPart()
		if err == io.EOF {
			break
		}
		if err != nil {
			return ts, err
		}
		// Skip non-file form parts
		if part.FileName() == "" {
			part.Close()
			continue
		}
		partTargets, parseErr := parseCSVPart(part)
		part.Close()
		if parseErr != nil {
			return ts, parseErr
		}
		ts = append(ts, partTargets...)
	}
	return ts, nil
}

// CheckAndCreateSSL is a helper to setup self-signed certificates for the administrative interface.
func CheckAndCreateSSL(cp string, kp string) error {
	// Check whether there is an existing SSL certificate and/or key, and if so, abort execution of this function
	if _, err := os.Stat(cp); !os.IsNotExist(err) {
		return nil
	}
	if _, err := os.Stat(kp); !os.IsNotExist(err) {
		return nil
	}

	log.Infof("Creating new self-signed certificates for administration interface")

	priv, err := ecdsa.GenerateKey(elliptic.P384(), rand.Reader)
	if err != nil {
		return fmt.Errorf("error generating tls private key: %v", err)
	}

	notBefore := time.Now()
	// Generate a certificate that lasts for 10 years
	notAfter := notBefore.Add(10 * 365 * 24 * time.Hour)

	serialNumberLimit := new(big.Int).Lsh(big.NewInt(1), 128)
	serialNumber, err := rand.Int(rand.Reader, serialNumberLimit)

	if err != nil {
		return fmt.Errorf("tls certificate generation: failed to generate a random serial number: %s", err)
	}

	template := x509.Certificate{
		SerialNumber: serialNumber,
		Subject: pkix.Name{
			Organization: []string{"Gophish"},
			CommonName:   "localhost",
		},
		DNSNames:    []string{"localhost"},
		IPAddresses: []net.IP{net.ParseIP("127.0.0.1"), net.ParseIP("::1")},
		NotBefore:   notBefore,
		NotAfter:    notAfter,

		KeyUsage:              x509.KeyUsageKeyEncipherment | x509.KeyUsageDigitalSignature,
		ExtKeyUsage:           []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
		BasicConstraintsValid: true,
	}

	derBytes, err := x509.CreateCertificate(rand.Reader, &template, &template, priv.Public(), priv)
	if err != nil {
		return fmt.Errorf("tls certificate generation: failed to create certificate: %s", err)
	}

	certOut, err := os.Create(cp)
	if err != nil {
		return fmt.Errorf("tls certificate generation: failed to open %s for writing: %s", cp, err)
	}
	pem.Encode(certOut, &pem.Block{Type: "CERTIFICATE", Bytes: derBytes})
	certOut.Close()

	keyOut, err := os.OpenFile(kp, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0600)
	if err != nil {
		return fmt.Errorf("tls certificate generation: failed to open %s for writing", kp)
	}

	b, err := x509.MarshalECPrivateKey(priv)
	if err != nil {
		return fmt.Errorf("tls certificate generation: unable to marshal ECDSA private key: %v", err)
	}

	pem.Encode(keyOut, &pem.Block{Type: "EC PRIVATE KEY", Bytes: b})
	keyOut.Close()

	log.Info("TLS Certificate Generation complete")
	return nil
}
