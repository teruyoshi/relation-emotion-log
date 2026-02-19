package main

import (
	"log"
	"os"
	"relation-emotion-log/internal/handler"
	"relation-emotion-log/internal/model"
	"relation-emotion-log/internal/repository"
	"relation-emotion-log/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	// Database configuration
	dsn := getEnv("DB_USER", "root") + ":" +
		getEnv("DB_PASSWORD", "password") + "@tcp(" +
		getEnv("DB_HOST", "localhost") + ":" +
		getEnv("DB_PORT", "3306") + ")/" +
		getEnv("DB_NAME", "relation_emotion_log") +
		"?charset=utf8mb4&parseTime=True&loc=Local"

	// Connect to database
	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Auto migrate tables
	if err := model.AutoMigrate(db); err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	// Initialize repository and seed data
	repo := repository.New(db)
	if err := repo.SeedTags(); err != nil {
		log.Fatal("Failed to seed tags:", err)
	}

	// Initialize layers
	svc := service.New(repo)
	h := handler.New(svc)

	// Initialize Gin router
	router := gin.Default()

	// CORS configuration
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	router.Use(cors.New(config))

	// Setup routes
	h.SetupRoutes(router)

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Start server
	port := getEnv("PORT", "8080")
	log.Printf("Server starting on port %s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}