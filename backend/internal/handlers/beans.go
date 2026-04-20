package handlers

import (
	"database/sql"
	"net/http"

	"coffeevalley/internal/models"

	"github.com/gin-gonic/gin"
)

type BeanHandler struct {
	DB *sql.DB
}

func (h *BeanHandler) GetDailyBean(c *gin.Context) {
	query := `
		SELECT b.bean_id, b.name, b.description, d.sale_price, b.price_per_unit,
		       TO_CHAR(d.featured_date, 'YYYY-MM-DD') as featured_date
		FROM daily_bean d
		JOIN beans b ON b.bean_id = d.bean_id
		WHERE d.sale_price >= 0
		ORDER BY d.featured_date DESC
		LIMIT 1
	`

	var bean models.DailyBeanDetail
	err := h.DB.QueryRow(query).Scan(
		&bean.BeanID, &bean.Name, &bean.Description,
		&bean.SalePrice, &bean.PricePerUnit, &bean.FeaturedDate,
	)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusOK, gin.H{"message": "No bean of the day set", "bean": nil})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily bean"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"bean": bean})
}

func (h *BeanHandler) GetAllBeans(c *gin.Context) {
	rows, err := h.DB.Query("SELECT bean_id, name, description, price_per_unit FROM beans ORDER BY name")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch beans"})
		return
	}
	defer rows.Close()

	var beans []models.Bean
	for rows.Next() {
		var b models.Bean
		if err := rows.Scan(&b.BeanID, &b.Name, &b.Description, &b.PricePerUnit); err != nil {
			continue
		}
		beans = append(beans, b)
	}

	if beans == nil {
		beans = []models.Bean{}
	}

	c.JSON(http.StatusOK, gin.H{"beans": beans})
}
