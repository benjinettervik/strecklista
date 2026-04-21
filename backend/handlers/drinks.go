package handlers

import (
	"database/sql"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"strecklista/models"
)

type DrinkHandler struct {
	DB       *sql.DB
	Location *time.Location
}

// --- Public endpoints ---

// GET /api/drink-types
// Returns all drink types (flat list, ordered by name).
func (h *DrinkHandler) ListTypes(c *gin.Context) {
	rows, err := h.DB.Query(`SELECT id, name, price FROM drink_types ORDER BY name COLLATE NOCASE`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	out := []models.DrinkType{}
	for rows.Next() {
		var d models.DrinkType
		if err := rows.Scan(&d.ID, &d.Name, &d.Price); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		out = append(out, d)
	}
	c.JSON(http.StatusOK, out)
}

type registerReq struct {
	Person      string `json:"person"`
	DrinkTypeID int64  `json:"drink_type_id"`
}

// POST /api/drinks
func (h *DrinkHandler) Register(c *gin.Context) {
	var req registerReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"})
		return
	}
	req.Person = strings.TrimSpace(req.Person)
	if req.Person == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "namn saknas"})
		return
	}
	if req.DrinkTypeID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "dryck saknas"})
		return
	}

	var name string
	var price float64
	err := h.DB.QueryRow(`SELECT name, price FROM drink_types WHERE id = ?`, req.DrinkTypeID).
		Scan(&name, &price)
	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "dryck finns ej"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	today := time.Now().In(h.Location).Format("2006-01-02")
	_, err = h.DB.Exec(`INSERT INTO registered_drinks (person, drink_name, drink_price, date) VALUES (?, ?, ?, ?)`,
		req.Person, name, price, today)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "drink_name": name})
}

// GET /api/tally?person=NAME&from=YYYY-MM-DD&to=YYYY-MM-DD
// Returns per-drink counts for a single person in the given date range.
// `from`/`to` are optional; default is yesterday..today in the server's timezone.
func (h *DrinkHandler) Tally(c *gin.Context) {
	person := strings.TrimSpace(c.Query("person"))
	if person == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "namn saknas"})
		return
	}

	now := time.Now().In(h.Location)
	defaultTo := now.Format("2006-01-02")
	defaultFrom := now.AddDate(0, 0, -1).Format("2006-01-02")

	from := c.Query("from")
	to := c.Query("to")
	if from == "" {
		from = defaultFrom
	}
	if to == "" {
		to = defaultTo
	}
	if _, err := time.Parse("2006-01-02", from); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltigt from-datum"})
		return
	}
	if _, err := time.Parse("2006-01-02", to); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltigt to-datum"})
		return
	}

	rows, err := h.DB.Query(`
		SELECT drink_name, COUNT(*) AS cnt
		FROM registered_drinks
		WHERE person = ? AND date BETWEEN ? AND ?
		GROUP BY drink_name
		ORDER BY drink_name COLLATE NOCASE
	`, person, from, to)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	lines := []models.TallyLine{}
	for rows.Next() {
		var tl models.TallyLine
		if err := rows.Scan(&tl.Name, &tl.Count); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		lines = append(lines, tl)
	}

	c.JSON(http.StatusOK, gin.H{
		"person": person,
		"from":   from,
		"to":     to,
		"lines":  lines,
	})
}

// --- Admin endpoints: drink types CRUD ---

func (h *DrinkHandler) ListAllTypes(c *gin.Context) {
	rows, err := h.DB.Query(`SELECT id, name, price FROM drink_types ORDER BY name COLLATE NOCASE`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	out := []models.DrinkType{}
	for rows.Next() {
		var d models.DrinkType
		if err := rows.Scan(&d.ID, &d.Name, &d.Price); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		out = append(out, d)
	}
	c.JSON(http.StatusOK, out)
}

type typeReq struct {
	Name  string  `json:"name"`
	Price float64 `json:"price"`
}

func (h *DrinkHandler) CreateType(c *gin.Context) {
	var req typeReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"})
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	if req.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltiga fält"})
		return
	}
	now := time.Now().In(h.Location).Format(time.RFC3339)
	res, err := h.DB.Exec(`INSERT INTO drink_types (name, price, created_at) VALUES (?, ?, ?)`,
		req.Name, req.Price, now)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	id, _ := res.LastInsertId()
	c.JSON(http.StatusOK, models.DrinkType{ID: id, Name: req.Name, Price: req.Price})
}

func (h *DrinkHandler) UpdateType(c *gin.Context) {
	id := c.Param("id")
	var req typeReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"})
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	if req.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltiga fält"})
		return
	}
	_, err := h.DB.Exec(`UPDATE drink_types SET name = ?, price = ? WHERE id = ?`,
		req.Name, req.Price, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// Hard delete — previously registered drinks keep their snapshot (name/price/date).
func (h *DrinkHandler) DeleteType(c *gin.Context) {
	id := c.Param("id")
	_, err := h.DB.Exec(`DELETE FROM drink_types WHERE id = ?`, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- Admin report ---

// GET /api/admin/report?from=YYYY-MM-DD&to=YYYY-MM-DD
func (h *DrinkHandler) Report(c *gin.Context) {
	from := c.Query("from")
	to := c.Query("to")
	if from == "" || to == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "from/to krävs"})
		return
	}
	if _, err := time.Parse("2006-01-02", from); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltigt from-datum"})
		return
	}
	if _, err := time.Parse("2006-01-02", to); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ogiltigt to-datum"})
		return
	}

	rows, err := h.DB.Query(`
		SELECT person, drink_name, drink_price, COUNT(*) AS cnt
		FROM registered_drinks
		WHERE date BETWEEN ? AND ?
		GROUP BY person, drink_name, drink_price
		ORDER BY person COLLATE NOCASE, drink_name COLLATE NOCASE
	`, from, to)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	byPerson := map[string]*models.ReportPersonRow{}
	var order []string
	for rows.Next() {
		var person, name string
		var price float64
		var count int
		if err := rows.Scan(&person, &name, &price, &count); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		row, ok := byPerson[person]
		if !ok {
			row = &models.ReportPersonRow{Person: person, Drinks: []models.ReportDrinkLine{}}
			byPerson[person] = row
			order = append(order, person)
		}
		subtotal := float64(count) * price
		row.Drinks = append(row.Drinks, models.ReportDrinkLine{
			Name:      name,
			Count:     count,
			UnitPrice: price,
			Subtotal:  subtotal,
		})
		row.TotalCost += subtotal
	}

	// Sort alphabetically, Swedish-aware collation isn't perfect but NOCASE + strings.ToLower fallback.
	sort.SliceStable(order, func(i, j int) bool {
		return strings.ToLower(order[i]) < strings.ToLower(order[j])
	})

	out := make([]models.ReportPersonRow, 0, len(order))
	for _, p := range order {
		out = append(out, *byPerson[p])
	}
	c.JSON(http.StatusOK, out)
}
