#!/bin/sh
set -eu

# Legacy jq config overrides remain supported alongside native GOPHISH_* env vars
update_cfg() {
    jq "$@" config.json > config.json.tmp && mv config.json.tmp config.json
}

if [ -n "${ADMIN_LISTEN_URL:-}" ]; then
    update_cfg --arg v "$ADMIN_LISTEN_URL" '.admin_server.listen_url = $v'
fi
if [ -n "${ADMIN_USE_TLS:-}" ]; then
    update_cfg --argjson v "$ADMIN_USE_TLS" '.admin_server.use_tls = $v'
fi
if [ -n "${ADMIN_CERT_PATH:-}" ]; then
    update_cfg --arg v "$ADMIN_CERT_PATH" '.admin_server.cert_path = $v'
fi
if [ -n "${ADMIN_KEY_PATH:-}" ]; then
    update_cfg --arg v "$ADMIN_KEY_PATH" '.admin_server.key_path = $v'
fi
if [ -n "${ADMIN_TRUSTED_ORIGINS:-}" ]; then
    update_cfg --arg v "$ADMIN_TRUSTED_ORIGINS" '.admin_server.trusted_origins = ($v | split(","))'
fi
if [ -n "${PHISH_LISTEN_URL:-}" ]; then
    update_cfg --arg v "$PHISH_LISTEN_URL" '.phish_server.listen_url = $v'
fi
if [ -n "${PHISH_USE_TLS:-}" ]; then
    update_cfg --argjson v "$PHISH_USE_TLS" '.phish_server.use_tls = $v'
fi
if [ -n "${PHISH_CERT_PATH:-}" ]; then
    update_cfg --arg v "$PHISH_CERT_PATH" '.phish_server.cert_path = $v'
fi
if [ -n "${PHISH_KEY_PATH:-}" ]; then
    update_cfg --arg v "$PHISH_KEY_PATH" '.phish_server.key_path = $v'
fi
if [ -n "${CONTACT_ADDRESS:-}" ]; then
    update_cfg --arg v "$CONTACT_ADDRESS" '.contact_address = $v'
fi
if [ -n "${DB_NAME:-}" ]; then
    update_cfg --arg v "$DB_NAME" '.db_name = $v'
fi
if [ -n "${DB_FILE_PATH:-}" ]; then
    update_cfg --arg v "$DB_FILE_PATH" '.db_path = $v'
fi

# Exec replaces PID 1 so SIGTERM / SIGINT trigger Go graceful shutdown immediately
exec ./gophish "$@"
