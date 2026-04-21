package main

import (
	"log"
	"os"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	Port          string
	AdminPassword string
	ViewPassword  string
	JWTSecret     string
	DBPath        string
	Location      *time.Location
	FrontendDist  string // path to built frontend for production serving; empty = don't serve
}

func LoadConfig() *Config {
	// Load .env if present (ignore error if file not there)
	_ = godotenv.Load()

	cfg := &Config{
		Port:          getEnv("PORT", "8080"),
		AdminPassword: os.Getenv("ADMIN_PASSWORD"),
		ViewPassword:  os.Getenv("VIEW_PASSWORD"),
		JWTSecret:     os.Getenv("JWT_SECRET"),
		DBPath:        getEnv("DB_PATH", "./strecklista.db"),
		FrontendDist:  os.Getenv("FRONTEND_DIST"),
	}

	tzName := getEnv("TZ", "Europe/Stockholm")
	loc, err := time.LoadLocation(tzName)
	if err != nil {
		log.Printf("warning: invalid TZ %q, falling back to UTC: %v", tzName, err)
		loc = time.UTC
	}
	cfg.Location = loc

	if cfg.AdminPassword == "" {
		log.Fatal("ADMIN_PASSWORD is required in environment or .env file")
	}
	if cfg.ViewPassword == "" {
		log.Fatal("VIEW_PASSWORD is required in environment or .env file")
	}
	if cfg.JWTSecret == "" {
		log.Fatal("JWT_SECRET is required in environment or .env file")
	}

	return cfg
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
