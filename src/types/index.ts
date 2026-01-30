export interface NewsItem {
  id: string;
  title: string;
  content: string;
  source: string;
  url: string;
  publishTime: Date;
  heat?: number;
  collectedAt: Date;
}

export interface NewsAnalysis {
  id: string;
  newsId: string;
  isStockRelated: boolean;
  affectedSectors?: SectorImpact[];
  affectedCompanies?: CompanyImpact[];
  summary: string;
  confidence: number;
  analyzedAt: Date;
}

export interface SectorImpact {
  name: string;
  impact: 'positive' | 'negative' | 'neutral';
  reason: string;
  confidence: number;
}

export interface CompanyImpact {
  name: string;
  stockCode: string;
  impact: 'positive' | 'negative' | 'neutral';
  reason: string;
  confidence: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
}

export interface UserSubscription {
  id: string;
  userId: string;
  sectors: string[];
  companies: string[];
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NewsCollector {
  name: string;
  collect(): Promise<NewsItem[]>;
}
