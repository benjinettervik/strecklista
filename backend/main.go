package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"strecklista/handlers"
)

func main() {
	cfg := LoadConfig()
	db := OpenDB(cfg.DBPath)
	defer db.Close()

	drinkH := &handlers.DrinkHandler{DB: db, Location: cfg.Location}
	adminH := &handlers.AdminHandler{Password: cfg.AdminPassword, JWTSecret: cfg.JWTSecret}
	viewerH := &handlers.ViewerHandler{Password: cfg.ViewPassword, JWTSecret: cfg.JWTSecret}

	r := gin.Default()

	// CORS for dev server (Vite on :5173)
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://127.0.0.1:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: false,
	}))

	api := r.Group("/api")
	{
		// Public login endpoints (no auth required)
		api.POST("/login", viewerH.Login)
		api.POST("/admin/login", adminH.Login)
	}

	// Viewer-protected public routes (require viewer or admin token)
	viewer := api.Group("/")
	viewer.Use(handlers.ViewerAuthMiddleware(cfg.JWTSecret))
	{
		viewer.GET("/drink-types", drinkH.ListTypes)
		viewer.POST("/drinks", drinkH.Register)
		viewer.GET("/tally", drinkH.Tally)
	}

	admin := api.Group("/admin")
	admin.Use(handlers.AuthMiddleware(cfg.JWTSecret))
	{
		admin.GET("/verify", adminH.Verify)
		admin.GET("/drink-types", drinkH.ListAllTypes)
		admin.POST("/drink-types", drinkH.CreateType)
		admin.PUT("/drink-types/:id", drinkH.UpdateType)
		admin.DELETE("/drink-types/:id", drinkH.DeleteType)
		admin.GET("/report", drinkH.Report)
	}

	// Serve frontend in production
	if cfg.FrontendDist != "" {
		serveFrontend(r, cfg.FrontendDist)
	}

	addr := ":" + cfg.Port
	log.Printf("Strecklista lyssnar på %s (TZ=%s)", addr, cfg.Location)
	if err := r.Run(addr); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

// serveFrontend serves the Vite build output and falls back to index.html for SPA routing.
func serveFrontend(r *gin.Engine, dist string) {
	absDist, err := filepath.Abs(dist)
	if err != nil {
		log.Fatalf("frontend dist: %v", err)
	}
	if _, err := os.Stat(absDist); err != nil {
		log.Printf("warning: FRONTEND_DIST path %q not found, skipping static serving", absDist)
		return
	}

	r.StaticFile("/", filepath.Join(absDist, "index.html"))
	r.Static("/assets", filepath.Join(absDist, "assets"))

	// SPA fallback: any non-API GET returns index.html
	r.NoRoute(func(c *gin.Context) {
		if c.Request.Method != http.MethodGet {
			c.Status(http.StatusNotFound)
			return
		}
		if strings.HasPrefix(c.Request.URL.Path, "/api/") {
			c.Status(http.StatusNotFound)
			return
		}
		c.File(filepath.Join(absDist, "index.html"))
	})
}
