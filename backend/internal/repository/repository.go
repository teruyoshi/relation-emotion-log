package repository

import (
	"errors"
	"fmt"
	"relation-emotion-log/internal/model"

	"gorm.io/gorm"
)

type Repository struct {
	db *gorm.DB
}

func New(db *gorm.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateLog(req *model.CreateLogRequest) (*model.Log, error) {
	// Create log instance
	log := &model.Log{
		Date:        req.Date,
		EventText:   req.EventText,
		EmotionText: req.EmotionText,
		ReasonText:  req.ReasonText,
	}

	// Start transaction
	tx := r.db.Begin()
	if tx.Error != nil {
		return nil, tx.Error
	}
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	// Create log
	if err := tx.Create(log).Error; err != nil {
		tx.Rollback()
		return nil, err
	}

	// Find and associate relationship tags
	var relationshipTags []model.RelationshipTag
	if len(req.RelationshipTagIDs) > 0 {
		if err := tx.Where("id IN ?", req.RelationshipTagIDs).Find(&relationshipTags).Error; err != nil {
			tx.Rollback()
			return nil, err
		}
		if err := tx.Model(log).Association("RelationshipTags").Replace(relationshipTags); err != nil {
			tx.Rollback()
			return nil, err
		}
	}

	// Find and associate emotion tags
	var emotionTags []model.EmotionTag
	if len(req.EmotionTagIDs) > 0 {
		if err := tx.Where("id IN ?", req.EmotionTagIDs).Find(&emotionTags).Error; err != nil {
			tx.Rollback()
			return nil, err
		}
		if err := tx.Model(log).Association("EmotionTags").Replace(emotionTags); err != nil {
			tx.Rollback()
			return nil, err
		}
	}

	// Commit transaction
	if err := tx.Commit().Error; err != nil {
		return nil, err
	}

	// Load associations
	log.RelationshipTags = relationshipTags
	log.EmotionTags = emotionTags

	return log, nil
}

func (r *Repository) GetLogByID(id uint) (*model.Log, error) {
	var log model.Log
	err := r.db.Preload("RelationshipTags").Preload("EmotionTags").First(&log, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, fmt.Errorf("log not found")
		}
		return nil, err
	}
	return &log, nil
}

func (r *Repository) GetLogs(filter *model.LogFilter) ([]model.Log, error) {
	query := r.db.Model(&model.Log{}).Preload("RelationshipTags").Preload("EmotionTags")

	// Apply month filter
	if filter.Month != "" {
		query = query.Where("DATE_FORMAT(date, '%Y-%m') = ?", filter.Month)
	}

	// Apply relationship tag filter
	if len(filter.RelationshipTagIDs) > 0 {
		query = query.Joins("JOIN log_relationship_tags lrt ON logs.id = lrt.log_id").
			Where("lrt.relationship_tag_id IN ?", filter.RelationshipTagIDs)
	}

	// Apply emotion tag filter
	if len(filter.EmotionTagIDs) > 0 {
		query = query.Joins("JOIN log_emotion_tags let ON logs.id = let.log_id").
			Where("let.emotion_tag_id IN ?", filter.EmotionTagIDs)
	}

	// Order by date and created_at
	query = query.Order("date DESC, created_at DESC")

	var logs []model.Log
	err := query.Find(&logs).Error
	return logs, err
}

func (r *Repository) GetMonthlyStats(month string) (*model.MonthlyStats, error) {
	var rows []model.MonthlyStatsRow

	err := r.db.Table("logs l").
		Select("rt.name as relationship_tag_name, et.name as emotion_tag_name, COUNT(*) as count").
		Joins("JOIN log_relationship_tags lrt ON l.id = lrt.log_id").
		Joins("JOIN relationship_tags rt ON lrt.relationship_tag_id = rt.id").
		Joins("JOIN log_emotion_tags let ON l.id = let.log_id").
		Joins("JOIN emotion_tags et ON let.emotion_tag_id = et.id").
		Where("DATE_FORMAT(l.date, '%Y-%m') = ?", month).
		Group("rt.name, et.name").
		Order("rt.name, et.name").
		Find(&rows).Error

	if err != nil {
		return nil, err
	}

	stats := make(map[string]map[string]int64)
	for _, row := range rows {
		if stats[row.RelationshipTagName] == nil {
			stats[row.RelationshipTagName] = make(map[string]int64)
		}
		stats[row.RelationshipTagName][row.EmotionTagName] = row.Count
	}

	return &model.MonthlyStats{
		Month: month,
		Stats: stats,
	}, nil
}

func (r *Repository) GetAllTags() (*model.TagsResponse, error) {
	var relationshipTags []model.RelationshipTag
	var emotionTags []model.EmotionTag

	if err := r.db.Order("id").Find(&relationshipTags).Error; err != nil {
		return nil, err
	}

	if err := r.db.Order("id").Find(&emotionTags).Error; err != nil {
		return nil, err
	}

	return &model.TagsResponse{
		RelationshipTags: relationshipTags,
		EmotionTags:      emotionTags,
	}, nil
}

// SeedTags creates initial tag data
func (r *Repository) SeedTags() error {
	// Check if tags already exist
	var count int64
	r.db.Model(&model.RelationshipTag{}).Count(&count)
	if count > 0 {
		return nil // Tags already exist
	}

	// Create relationship tags
	relationshipTags := []model.RelationshipTag{
		{Name: "上司"},
		{Name: "同僚"},
		{Name: "部下"},
		{Name: "家族"},
		{Name: "友人"},
		{Name: "パートナー"},
		{Name: "その他"},
	}

	for _, tag := range relationshipTags {
		if err := r.db.Create(&tag).Error; err != nil {
			return err
		}
	}

	// Create emotion tags
	emotionTags := []model.EmotionTag{
		{Name: "喜"},
		{Name: "怒"},
		{Name: "哀"},
		{Name: "楽"},
	}

	for _, tag := range emotionTags {
		if err := r.db.Create(&tag).Error; err != nil {
			return err
		}
	}

	return nil
}