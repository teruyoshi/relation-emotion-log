package service

import (
	"errors"
	"relation-emotion-log/internal/model"
	"relation-emotion-log/internal/repository"
	"strconv"
	"time"
)

type Service struct {
	repo *repository.Repository
}

func New(repo *repository.Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) CreateLog(req *model.CreateLogRequest) (*model.Log, error) {
	if err := s.validateCreateLogRequest(req); err != nil {
		return nil, err
	}

	// Ensure date is not in the future
	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.New("invalid date format")
	}

	if date.After(time.Now()) {
		return nil, errors.New("date cannot be in the future")
	}

	return s.repo.CreateLog(req)
}

func (s *Service) GetLogByID(idStr string) (*model.Log, error) {
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		return nil, errors.New("invalid log ID")
	}

	return s.repo.GetLogByID(uint(id))
}

func (s *Service) GetLogs(filter *model.LogFilter) ([]model.Log, error) {
	if filter == nil {
		filter = &model.LogFilter{}
	}

	// Validate month format if provided
	if filter.Month != "" {
		_, err := time.Parse("2006-01", filter.Month)
		if err != nil {
			return nil, errors.New("invalid month format, expected YYYY-MM")
		}
	}

	return s.repo.GetLogs(filter)
}

func (s *Service) GetMonthlyStats(month string) (*model.MonthlyStats, error) {
	if month == "" {
		return nil, errors.New("month is required")
	}

	_, err := time.Parse("2006-01", month)
	if err != nil {
		return nil, errors.New("invalid month format, expected YYYY-MM")
	}

	return s.repo.GetMonthlyStats(month)
}

func (s *Service) GetAllTags() (*model.TagsResponse, error) {
	return s.repo.GetAllTags()
}

func (s *Service) validateCreateLogRequest(req *model.CreateLogRequest) error {
	if req == nil {
		return errors.New("request is required")
	}

	if req.Date == "" {
		return errors.New("date is required")
	}

	if req.EventText == "" {
		return errors.New("event text is required")
	}

	if req.EmotionText == "" {
		return errors.New("emotion text is required")
	}

	if req.ReasonText == "" {
		return errors.New("reason text is required")
	}

	if len(req.RelationshipTagIDs) == 0 {
		return errors.New("at least one relationship tag is required")
	}

	if len(req.EmotionTagIDs) == 0 {
		return errors.New("at least one emotion tag is required")
	}

	return nil
}