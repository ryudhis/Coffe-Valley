package models

import "time"

type Login struct {
	UserID       string    `json:"user_id"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"created_at"`
}

type Bean struct {
	BeanID       int     `json:"bean_id"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	PricePerUnit float64 `json:"price_per_unit"`
}

type DailyBean struct {
	ID           int       `json:"id"`
	BeanID       int       `json:"bean_id"`
	SalePrice    float64   `json:"sale_price"`
	FeaturedDate time.Time `json:"featured_date"`
}

type DailyBeanDetail struct {
	BeanID       int     `json:"bean_id"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	SalePrice    float64 `json:"sale_price"`
	PricePerUnit float64 `json:"price_per_unit"`
	FeaturedDate string  `json:"featured_date"`
}

type Distributor struct {
	DistributorID int    `json:"distributor_id"`
	Name          string `json:"name"`
	City          string `json:"city"`
	State         string `json:"state"`
	Country       string `json:"country"`
	Phone         string `json:"phone"`
	Email         string `json:"email"`
}

type Upload struct {
	DocumentID int       `json:"document_id"`
	Title      string    `json:"title"`
	Author     string    `json:"author"`
	FileURL    string    `json:"file_url"`
	UploadedAt time.Time `json:"uploaded_at"`
}
