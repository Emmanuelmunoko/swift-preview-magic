export type RiskLevel = 'high' | 'medium' | 'low' | 'safe';
export type ScanType = 'url' | 'email' | 'sms';
export type AlertType = 'high' | 'medium' | 'low';

export interface ScanResult {
  id: string;
  content: string;
  type: ScanType;
  riskLevel: RiskLevel;
  riskScore: number;
  timestamp: string;
  indicators: string[];
  recommendation: string;
}

export interface ThreatAlert {
  id: number;
  type: AlertType;
  title: string;
  description: string;
  region: string;
  reports: number;
  timestamp: string;
}

export interface PhishingAnalysis {
  riskScore: number;
  riskLevel: RiskLevel;
  indicators: string[];
  recommendation: string;
  details: {
    domainAge?: string;
    httpsEnabled?: boolean;
    suspiciousKeywords?: string[];
    urlLength?: number;
  };
}
