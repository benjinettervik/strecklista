.PHONY: help install dev-backend dev-frontend build build-frontend build-backend run clean

help:
	@echo "Strecklista targets:"
	@echo "  make install         Install frontend deps"
	@echo "  make dev-backend     Run Go backend on :8080"
	@echo "  make dev-frontend    Run Vite dev server on :5173 (proxies /api)"
	@echo "  make build           Build frontend + backend binary"
	@echo "  make run             Run built binary (serves API + frontend on :8080)"
	@echo "  make clean           Remove build artifacts"

install:
	cd frontend && npm install

dev-backend:
	cd backend && go run .

dev-frontend:
	cd frontend && npm run dev

build-frontend:
	cd frontend && npm run build

build-backend:
	cd backend && go build -o strecklista .

build: build-frontend build-backend

run:
	cd backend && FRONTEND_DIST=../frontend/dist ./strecklista

clean:
	rm -rf frontend/dist
	rm -f backend/strecklista backend/strecklista.exe
