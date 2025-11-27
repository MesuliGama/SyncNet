export enum Sentiment {
  Positive = 'POSITIVE',
  Negative = 'NEGATIVE',
  Neutral = 'NEUTRAL',
}

export enum DataSource {
  CustomerReview = 'CUSTOMER_REVIEW',
  SocialMedia = 'SOCIAL_MEDIA_POST',
  Other = 'OTHER',
}

export interface AnalysisResult {
  id: string;
  text: string;
  sentiment: Sentiment;
  dataSource: DataSource;
  confidence: number;
  keywords: string[];
  explanation: string;
}

export interface GeminiAnalysisResponse {
  sentiment: Sentiment;
  dataSource: DataSource;
  confidence: number;
  keywords: string[];
  explanation: string;
}

export interface AnalysisBatch {
  id: string;
  name: string;
  createdAt: string;
  results: AnalysisResult[];
}
