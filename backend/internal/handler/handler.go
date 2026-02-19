package handler

import (
	"net/http"
	"relation-emotion-log/internal/model"
	"relation-emotion-log/internal/service"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *service.Service
}

func New(service *service.Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) CreateLog(c *gin.Context) {
	var req model.CreateLogRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log, err := h.service.CreateLog(&req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, log)
}

func (h *Handler) GetLogByID(c *gin.Context) {
	idStr := c.Param("id")

	log, err := h.service.GetLogByID(idStr)
	if err != nil {
		if strings.Contains(err.Error(), "not found") {
			c.JSON(http.StatusNotFound, gin.H{"error": "log not found"})
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		}
		return
	}

	c.JSON(http.StatusOK, log)
}

func (h *Handler) GetLogs(c *gin.Context) {
	filter := &model.LogFilter{}

	// Parse relationship tag IDs
	if relationshipTagIDsStr := c.Query("relationship_tag_ids"); relationshipTagIDsStr != "" {
		idStrs := strings.Split(relationshipTagIDsStr, ",")
		for _, idStr := range idStrs {
			if id, err := strconv.ParseUint(strings.TrimSpace(idStr), 10, 32); err == nil {
				filter.RelationshipTagIDs = append(filter.RelationshipTagIDs, uint(id))
			}
		}
	}

	// Parse emotion tag IDs
	if emotionTagIDsStr := c.Query("emotion_tag_ids"); emotionTagIDsStr != "" {
		idStrs := strings.Split(emotionTagIDsStr, ",")
		for _, idStr := range idStrs {
			if id, err := strconv.ParseUint(strings.TrimSpace(idStr), 10, 32); err == nil {
				filter.EmotionTagIDs = append(filter.EmotionTagIDs, uint(id))
			}
		}
	}

	// Parse month
	filter.Month = c.Query("month")

	logs, err := h.service.GetLogs(filter)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, logs)
}

func (h *Handler) GetMonthlyStats(c *gin.Context) {
	month := c.Query("month")
	if month == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "month parameter is required (YYYY-MM format)"})
		return
	}

	stats, err := h.service.GetMonthlyStats(month)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

func (h *Handler) GetAllTags(c *gin.Context) {
	tags, err := h.service.GetAllTags()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, tags)
}

func (h *Handler) SetupRoutes(router *gin.Engine) {
	api := router.Group("/api")
	{
		api.POST("/logs", h.CreateLog)
		api.GET("/logs", h.GetLogs)
		api.GET("/logs/:id", h.GetLogByID)
		api.GET("/stats/monthly", h.GetMonthlyStats)
		api.GET("/tags", h.GetAllTags)
	}
}