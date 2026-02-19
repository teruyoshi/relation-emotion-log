package model

import (
	"time"
	"gorm.io/gorm"
)

type Log struct {
	ID           uint                `json:"id" gorm:"primarykey"`
	Date         string              `json:"date" gorm:"type:date;not null"`
	EventText    string              `json:"event_text" gorm:"type:text;not null"`
	EmotionText  string              `json:"emotion_text" gorm:"type:text;not null"`
	ReasonText   string              `json:"reason_text" gorm:"type:text;not null"`
	CreatedAt    time.Time           `json:"created_at"`
	UpdatedAt    time.Time           `json:"updated_at"`
	RelationshipTags []RelationshipTag `json:"relationship_tags" gorm:"many2many:log_relationship_tags;"`
	EmotionTags      []EmotionTag      `json:"emotion_tags" gorm:"many2many:log_emotion_tags;"`
}

type RelationshipTag struct {
	ID   uint   `json:"id" gorm:"primarykey"`
	Name string `json:"name" gorm:"type:varchar(255);uniqueIndex;not null"`
	Logs []Log  `json:"-" gorm:"many2many:log_relationship_tags;"`
}

type EmotionTag struct {
	ID   uint  `json:"id" gorm:"primarykey"`
	Name string `json:"name" gorm:"type:varchar(255);uniqueIndex;not null"`
	Logs []Log  `json:"-" gorm:"many2many:log_emotion_tags;"`
}

type CreateLogRequest struct {
	Date                string  `json:"date"`
	EventText          string  `json:"event_text"`
	EmotionText        string  `json:"emotion_text"`
	ReasonText         string  `json:"reason_text"`
	RelationshipTagIDs []uint  `json:"relationship_tag_ids"`
	EmotionTagIDs      []uint  `json:"emotion_tag_ids"`
}

type LogFilter struct {
	RelationshipTagIDs []uint  `json:"relationship_tag_ids"`
	EmotionTagIDs      []uint  `json:"emotion_tag_ids"`
	Month              string  `json:"month"` // YYYY-MM format
}

type MonthlyStatsRow struct {
	RelationshipTagName string `json:"relationship_tag_name"`
	EmotionTagName      string `json:"emotion_tag_name"`
	Count               int64  `json:"count"`
}

type MonthlyStats struct {
	Month string                       `json:"month"`
	Stats map[string]map[string]int64  `json:"stats"` // relationship_tag -> emotion_tag -> count
}

type TagsResponse struct {
	RelationshipTags []RelationshipTag `json:"relationship_tags"`
	EmotionTags      []EmotionTag      `json:"emotion_tags"`
}

// AutoMigrate will create tables based on struct definitions
func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(&Log{}, &RelationshipTag{}, &EmotionTag{})
}