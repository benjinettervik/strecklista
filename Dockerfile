# Stage 1: Build the frontend
FROM node:24-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build the Go backend
FROM golang:1.22-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 GOOS=linux go build -o strecklista .

# Stage 3: Minimal runtime image
FROM alpine:3.20
# tzdata is needed for time.LoadLocation (TZ env var support)
RUN apk add --no-cache tzdata

COPY --from=backend-builder /app/backend/strecklista /app/bin/strecklista
COPY --from=frontend-builder /app/frontend/dist /app/bin/frontend/dist

# /app/data is the only directory that needs to be persisted
RUN mkdir -p /app/data
VOLUME ["/app/data"]

ENV PORT=8080
ENV TZ=Europe/Stockholm
ENV DB_PATH=/app/data/strecklista.db
ENV FRONTEND_DIST=/app/bin/frontend/dist

EXPOSE 8080

# ADMIN_PASSWORD and JWT_SECRET must be provided at runtime via -e or --env-file
CMD ["/app/bin/strecklista"]
