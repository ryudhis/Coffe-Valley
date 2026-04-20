package router

import (
	"database/sql"
	"time"

	"coffeevalley/internal/config"
	"coffeevalley/internal/handlers"
	"coffeevalley/internal/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(db *sql.DB, cfg *config.Config) *gin.Engine {
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	authHandler := &handlers.AuthHandler{DB: db, Cfg: cfg}
	beanHandler := &handlers.BeanHandler{DB: db}
	distHandler := &handlers.DistributorHandler{DB: db}
	uploadHandler := &handlers.UploadHandler{DB: db, UploadDir: cfg.UploadDir}

	r.Static("/uploads", cfg.UploadDir)

	api := r.Group("/api")

	auth := api.Group("/auth")
	{
		auth.POST("/login", authHandler.Login)
	}

	protected := api.Group("")
	protected.Use(middleware.AuthRequired(cfg))
	{
		protected.POST("/auth/logout", authHandler.Logout)
		protected.GET("/auth/me", authHandler.Me)

		protected.GET("/beans/daily", beanHandler.GetDailyBean)
		protected.GET("/beans", beanHandler.GetAllBeans)

		protected.GET("/distributors", distHandler.GetAll)
		protected.POST("/distributors", distHandler.Create)
		protected.PUT("/distributors/:id", distHandler.Update)

		protected.GET("/uploads", uploadHandler.GetAll)
		protected.POST("/uploads", uploadHandler.Create)
	}

	return r
}
