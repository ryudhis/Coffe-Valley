package handlers

import (
	"database/sql"
	"net/http"
	"strconv"

	"coffeevalley/internal/models"

	"github.com/gin-gonic/gin"
)

type DistributorHandler struct {
	DB *sql.DB
}

func (h *DistributorHandler) GetAll(c *gin.Context) {
	rows, err := h.DB.Query(
		"SELECT distributor_id, name, city, state, country, phone, email FROM distributors ORDER BY name",
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch distributors"})
		return
	}
	defer rows.Close()

	var distributors []models.Distributor
	for rows.Next() {
		var d models.Distributor
		if err := rows.Scan(&d.DistributorID, &d.Name, &d.City, &d.State, &d.Country, &d.Phone, &d.Email); err != nil {
			continue
		}
		distributors = append(distributors, d)
	}

	if distributors == nil {
		distributors = []models.Distributor{}
	}

	c.JSON(http.StatusOK, gin.H{"distributors": distributors})
}

type distributorRequest struct {
	Name    string `json:"name" binding:"required"`
	City    string `json:"city"`
	State   string `json:"state"`
	Country string `json:"country"`
	Phone   string `json:"phone"`
	Email   string `json:"email"`
}

func (h *DistributorHandler) Create(c *gin.Context) {
	var req distributorRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Distributor name is required"})
		return
	}

	var id int
	err := h.DB.QueryRow(
		`INSERT INTO distributors (name, city, state, country, phone, email)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 RETURNING distributor_id`,
		req.Name, req.City, req.State, req.Country, req.Phone, req.Email,
	).Scan(&id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create distributor"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Distributor created",
		"distributor": models.Distributor{
			DistributorID: id,
			Name:          req.Name,
			City:          req.City,
			State:         req.State,
			Country:       req.Country,
			Phone:         req.Phone,
			Email:         req.Email,
		},
	})
}

func (h *DistributorHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid distributor ID"})
		return
	}

	var req distributorRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Distributor name is required"})
		return
	}

	result, err := h.DB.Exec(
		`UPDATE distributors
		 SET name=$1, city=$2, state=$3, country=$4, phone=$5, email=$6
		 WHERE distributor_id=$7`,
		req.Name, req.City, req.State, req.Country, req.Phone, req.Email, id,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update distributor"})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Distributor not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Distributor updated",
		"distributor": models.Distributor{
			DistributorID: id,
			Name:          req.Name,
			City:          req.City,
			State:         req.State,
			Country:       req.Country,
			Phone:         req.Phone,
			Email:         req.Email,
		},
	})
}
