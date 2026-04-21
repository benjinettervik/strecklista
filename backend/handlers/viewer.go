package handlers

import (
	"crypto/subtle"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type ViewerHandler struct {
	Password  string
	JWTSecret string
}

func (h *ViewerHandler) Login(c *gin.Context) {
	var req loginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"})
		return
	}
	// Constant-time compare to avoid timing leaks on the viewer password.
	if subtle.ConstantTimeCompare([]byte(req.Password), []byte(h.Password)) != 1 {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "fel lösenord"})
		return
	}

	claims := jwt.MapClaims{
		"sub": "viewer",
		"exp": time.Now().Add(30 * 24 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
	}
	tok := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signed, err := tok.SignedString([]byte(h.JWTSecret))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "token sign failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"token": signed})
}
