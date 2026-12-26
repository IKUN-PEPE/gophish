package middleware

import (
	"crypto/sha256"
	"crypto/sha512"
	"encoding/gob"
	"net/http"

	"github.com/gophish/gophish/models"
	"github.com/gorilla/securecookie"
	"github.com/gorilla/sessions"
)

// init registers the necessary models to be saved in the session later
func init() {
	gob.Register(&models.User{})
	gob.Register(&models.Flash{})
	applyStoreOptions(Store, false)
}

func applyStoreOptions(s *sessions.CookieStore, secure bool) {
	s.Options.HttpOnly = true
	s.Options.Secure = secure
	s.Options.SameSite = http.SameSiteLaxMode
	// Session validity: 5 days
	s.MaxAge(86400 * 5)
}

// ConfigureSessionStore initializes the cookie store with either a persistent
// operator-supplied key (recommended for commercial / multi-instance deployments)
// or freshly generated cryptographic keys when empty.
func ConfigureSessionStore(secretKey string, secure bool) {
	if secretKey != "" {
		authKey := sha512.Sum512([]byte("gophish-session-auth:" + secretKey))
		encKey := sha256.Sum256([]byte("gophish-session-enc:" + secretKey))
		Store = sessions.NewCookieStore(authKey[:], encKey[:])
	}
	applyStoreOptions(Store, secure)
}

// Store contains the session information for the request
var Store = sessions.NewCookieStore(
	[]byte(securecookie.GenerateRandomKey(64)), // Signing key
	[]byte(securecookie.GenerateRandomKey(32)), // Encryption key
)
