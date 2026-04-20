package database

import (
	"database/sql"
	"log"

	"golang.org/x/crypto/bcrypt"
)

func RunMigrations(db *sql.DB) {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS logins (
			user_id VARCHAR(100) PRIMARY KEY,
			password_hash TEXT NOT NULL,
			created_at TIMESTAMP DEFAULT NOW()
		)`,
		`CREATE TABLE IF NOT EXISTS beans (
			bean_id SERIAL PRIMARY KEY,
			name VARCHAR(200) NOT NULL,
			description TEXT,
			price_per_unit NUMERIC(10,2) NOT NULL DEFAULT 0
		)`,
		`CREATE TABLE IF NOT EXISTS daily_bean (
			id SERIAL PRIMARY KEY,
			bean_id INTEGER REFERENCES beans(bean_id) ON DELETE CASCADE,
			sale_price NUMERIC(10,2) NOT NULL DEFAULT 0,
			featured_date DATE DEFAULT CURRENT_DATE
		)`,
		`CREATE TABLE IF NOT EXISTS distributors (
			distributor_id SERIAL PRIMARY KEY,
			name VARCHAR(200) NOT NULL,
			city VARCHAR(100),
			state VARCHAR(100),
			country VARCHAR(100),
			phone VARCHAR(50),
			email VARCHAR(200)
		)`,
		`CREATE TABLE IF NOT EXISTS uploads (
			document_id SERIAL PRIMARY KEY,
			title VARCHAR(300) NOT NULL,
			author VARCHAR(200),
			file_url TEXT NOT NULL,
			uploaded_at TIMESTAMP DEFAULT NOW()
		)`,
	}

	for _, q := range queries {
		if _, err := db.Exec(q); err != nil {
			log.Fatalf("Migration failed: %v\nQuery: %s", err, q)
		}
	}

	log.Println("✓ Database migrations completed")
}

func SeedData(db *sql.DB) {
	var userCount int
	db.QueryRow("SELECT COUNT(*) FROM logins").Scan(&userCount)
	if userCount == 0 {
		hash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		db.Exec("INSERT INTO logins (user_id, password_hash) VALUES ($1, $2)", "admin", string(hash))
		log.Println("✓ Seeded default user: admin / admin123")
	}

	var beanCount int
	db.QueryRow("SELECT COUNT(*) FROM beans").Scan(&beanCount)
	if beanCount == 0 {
		beans := []struct {
			Name        string
			Description string
			Price       float64
		}{
			{"Kopi Gayo Aceh", "Kopi arabika premium dari dataran tinggi Gayo, Aceh. Cita rasa earthy dengan keasaman lembut, aroma rempah khas, dan body yang kuat.", 185000},
			{"Kopi Toraja Sapan", "Arabika dari pegunungan Toraja, Sulawesi Selatan. Rasa cokelat gelap berpadu dengan nada buah kering dan aroma tanah yang khas.", 175000},
			{"Kopi Mandheling Sumatra", "Kopi robusta-arabika dari Mandailing Natal, Sumatera Utara. Body penuh, rendah asam, dengan aftertaste herbal yang panjang.", 160000},
			{"Kopi Flores Bajawa", "Arabika single-origin dari lereng Gunung Inie Rie, Flores. Aroma floral dengan sentuhan cokelat susu dan keasaman buah yang menyegarkan.", 195000},
			{"Kopi Wamena Papua", "Kopi arabika organik dari Lembah Baliem, Papua. Tumbuh liar tanpa pestisida, rasa bersih dan kompleks dengan nada madu dan buah tropis.", 225000},
			{"Kopi Kintamani Bali", "Arabika dari kawasan Kintamani, Bali. Ditanam bersama jeruk, menghasilkan rasa buah segar khas dengan keasaman citrus yang unik.", 170000},
			{"Kopi Liberika Rangsang Meranti", "Kopi liberika langka dari Riau. Aroma buah nangka dan fermentasi yang khas, body sedang dengan rasa asap halus.", 210000},
			{"Kopi Java Preanger", "Arabika warisan kolonial dari Priangan, Jawa Barat. Rasa klasik dengan body seimbang, nada rempah halus, dan keasaman medium.", 155000},
		}
		for _, b := range beans {
			db.Exec("INSERT INTO beans (name, description, price_per_unit) VALUES ($1, $2, $3)", b.Name, b.Description, b.Price)
		}
		log.Println("✓ Seeded Indonesian coffee beans")
	}

	var dailyCount int
	db.QueryRow("SELECT COUNT(*) FROM daily_bean").Scan(&dailyCount)
	if dailyCount == 0 {
		db.Exec("INSERT INTO daily_bean (bean_id, sale_price, featured_date) VALUES (1, 165000, CURRENT_DATE)")
		log.Println("✓ Seeded daily bean")
	}

	var distCount int
	db.QueryRow("SELECT COUNT(*) FROM distributors").Scan(&distCount)
	if distCount == 0 {
		distributors := []struct {
			Name, City, State, Country, Phone, Email string
		}{
			{"Kopi Kapal Turu", "Jakarta", "DKI Jakarta", "Indonesia", "+62-21-5555-0100", "mail@kapalturu.com"},
			{"Jaya Abadi Kopi", "Jakarta", "DKI Jakarta", "Indonesia", "+62-21-5555-0200", "info@jaya-abadi.id"},
			{"Kopi Ananda", "Jakarta", "DKI Jakarta", "Indonesia", "+62-21-5555-0300", "ananda@kopienak.com"},
			{"Kopi Senja", "Bandung", "Jawa Barat", "Indonesia", "+62-21-5555-0400", "senja@kopisenja.com"},
			{"Kopi Pagi", "Surabaya", "Jawa Timur", "Indonesia", "+62-21-5555-0500", "pagi@kopipagi.com"},
			{"Kopi Malam", "Yogyakarta", "Jawa Tengah", "Indonesia", "+62-21-5555-0600", "malam@kopimalam.com"},
			{"Kopi Sore", "Medan", "Sumatera Utara", "Indonesia", "+62-21-5555-0700", "sore@kopisore.com"},
			{"Kopi Siang", "Makassar", "Sulawesi Selatan", "Indonesia", "+62-21-5555-0800", "siang@kopisiang.com"},
			{"Kopi Nusantara", "Jakarta", "DKI Jakarta", "Indonesia", "+62-21-5555-0900", "nusantara@kopinusantara.com"},
		}
		for _, d := range distributors {
			db.Exec(
				"INSERT INTO distributors (name, city, state, country, phone, email) VALUES ($1,$2,$3,$4,$5,$6)",
				d.Name, d.City, d.State, d.Country, d.Phone, d.Email,
			)
		}
		log.Println("✓ Seeded sample distributors")
	}
}
