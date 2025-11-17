export interface FeedbackItem {
  id: number;
  timestamp: number;
  timestamp_seconds: number;
  timestamp_formatted: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  coaching_tip: string;
}

export interface VideoAnalysis {
  overall_summary: string;
  overall_assessment: string;
  activity_detected: string;
  feedback_items: FeedbackItem[];
  positive_highlights: string[];
  priority_improvements: string[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  videoId: string;
  videoUrl: string;
  filename: string;
  size: number;
}

export interface AnalysisResponse {
  success: boolean;
  videoId: string;
  fileSize: string;
  analysis: VideoAnalysis;
}
