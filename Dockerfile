# Stage 1: Build and minify frontend assets with esbuild
FROM node:22-alpine AS build-assets
WORKDIR /build
COPY package.json ./
COPY scripts/ ./scripts/
COPY static/ ./static/
RUN npm install --no-audit --no-fund && npm run build

# Stage 2: Build pure-Go static binary (CGO_ENABLED=0, zero glibc/gcc dependency)
FROM golang:1.23-alpine AS build-go
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/gophish .

# Stage 3: Minimal hardened runtime container
FROM alpine:3.21

RUN apk add --no-cache ca-certificates tzdata jq libcap curl && \
    adduser -D -h /opt/gophish -s /bin/sh app

WORKDIR /opt/gophish

COPY --from=build-go /out/gophish ./gophish
COPY --from=build-assets /build/static/ ./static/
COPY templates/ ./templates/
COPY db/ ./db/
COPY docker/run.sh ./docker/run.sh
COPY config.json VERSION LICENSE README.md ./

RUN chmod +x ./gophish ./docker/run.sh && \
    setcap 'cap_net_bind_service=+ep' /opt/gophish/gophish && \
    mkdir -p /opt/gophish/data && \
    chown -R app:app /opt/gophish

USER app

EXPOSE 3333 80 443 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -kfsS https://127.0.0.1:3333/healthz >/dev/null 2>&1 || curl -fsS http://127.0.0.1:3333/healthz >/dev/null 2>&1 || exit 1

ENTRYPOINT ["./docker/run.sh"]
