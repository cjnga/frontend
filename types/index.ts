export interface Advisory {
  type: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface ScanResult {
  id?: string;
  content_type: string;
  content_preview: string;
  is_spam: boolean;
  risk_score: number;
  risk_level: 'safe' | 'low' | 'medium' | 'high' | 'critical';
  verdict: string;
  reasons: string[];
  probable_source: string;
  source_category: string;
  matched_scams: ScamMatch[];
  recommendations: string[];
  confidence: number;
  advisories?: Advisory[];
  created_at: string;
}

export interface ScamMatch {
  title: string;
  similarity: number;
  source: string;
  date?: string;
}

export interface ScanHistory {
  scans: ScanResult[];
  total: number;
  page: number;
  per_page: number;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export type ContentType = 'text' | 'link' | 'email' | 'sms';
