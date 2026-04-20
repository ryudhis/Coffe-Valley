package handlers

import (
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"coffeevalley/internal/models"

	"github.com/gin-gonic/gin"
)

type UploadHandler struct {
	DB        *sql.DB
	UploadDir string
}

func (h *UploadHandler) GetAll(c *gin.Context) {
	rows, err := h.DB.Query(
		"SELECT document_id, title, author, file_url, uploaded_at FROM uploads ORDER BY uploaded_at DESC",
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch uploads"})
		return
	}
	defer rows.Close()

	var uploads []models.Upload
	for rows.Next() {
		var u models.Upload
		if err := rows.Scan(&u.DocumentID, &u.Title, &u.Author, &u.FileURL, &u.UploadedAt); err != nil {
			continue
		}
		uploads = append(uploads, u)
	}

	if uploads == nil {
		uploads = []models.Upload{}
	}

	c.JSON(http.StatusOK, gin.H{"uploads": uploads})
}

func (h *UploadHandler) Create(c *gin.Context) {
	title := c.PostForm("title")
	author := c.PostForm("author")

	if title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Title is required"})
		return
	}

	file, err := c.FormFile("document")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Document file is required"})
		return
	}

	if err := os.MkdirAll(h.UploadDir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create upload directory"})
		return
	}

	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%d_%s%s", time.Now().UnixNano(), filepath.Base(file.Filename[:len(file.Filename)-len(ext)]), ext)
	savePath := filepath.Join(h.UploadDir, filename)

	if err := c.SaveUploadedFile(file, savePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	fileURL := "/uploads/" + filename

	var docID int
	err = h.DB.QueryRow(
		"INSERT INTO uploads (title, author, file_url) VALUES ($1, $2, $3) RETURNING document_id",
		title, author, fileURL,
	).Scan(&docID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save document metadata"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Document uploaded successfully",
		"upload": models.Upload{
			DocumentID: docID,
			Title:      title,
			Author:     author,
			FileURL:    fileURL,
			UploadedAt: time.Now(),
		},
	})
}
