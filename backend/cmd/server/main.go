package main

import (
	"fmt"
	"log"

	"coffeevalley/internal/config"
	"coffeevalley/internal/database"
	"coffeevalley/internal/router"
)

func main() {
	cfg := config.Load()

	db := database.Connect(cfg)
	defer db.Close()

	database.RunMigrations(db)
	database.SeedData(db)

	r := router.Setup(db, cfg)

	addr := fmt.Sprintf(":%s", cfg.ServerPort)
	log.Printf("☕ Coffee Valley API running on http://localhost%s", addr)
	if err := r.Run(addr); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
