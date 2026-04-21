package models

type DrinkType struct {
	ID    int64   `json:"id"`
	Name  string  `json:"name"`
	Price float64 `json:"price"`
}

type RegisteredDrink struct {
	ID         int64   `json:"id"`
	Person     string  `json:"person"`
	DrinkName  string  `json:"drink_name"`
	DrinkPrice float64 `json:"drink_price"`
	Date       string  `json:"date"` // YYYY-MM-DD
}

type ReportDrinkLine struct {
	Name      string  `json:"name"`
	Count     int     `json:"count"`
	UnitPrice float64 `json:"unit_price"`
	Subtotal  float64 `json:"subtotal"`
}

type ReportPersonRow struct {
	Person    string            `json:"person"`
	TotalCost float64           `json:"total_cost"`
	Drinks    []ReportDrinkLine `json:"drinks"`
}

// TallyLine is a per-drink count for a single person in a date range.
type TallyLine struct {
	Name  string `json:"name"`
	Count int    `json:"count"`
}
