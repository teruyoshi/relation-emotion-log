export interface Log {
  id: number;
  date: string;
  event_text: string;
  emotion_text: string;
  reason_text: string;
  created_at: string;
}

export interface RelationshipTag {
  id: number;
  name: string;
}

export interface EmotionTag {
  id: number;
  name: string;
}

export interface LogWithTags extends Log {
  relationship_tags: RelationshipTag[];
  emotion_tags: EmotionTag[];
}

export interface CreateLogRequest {
  date: string;
  event_text: string;
  emotion_text: string;
  reason_text: string;
  relationship_tag_ids: number[];
  emotion_tag_ids: number[];
}

export interface LogFilter {
  relationship_tag_ids?: number[];
  emotion_tag_ids?: number[];
  month?: string;
}

export interface MonthlyStats {
  month: string;
  stats: Record<string, Record<string, number>>;
}

export interface TagsResponse {
  relationship_tags: RelationshipTag[];
  emotion_tags: EmotionTag[];
}