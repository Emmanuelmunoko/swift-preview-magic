import { PhishingAnalysis, RiskLevel, ScanType } from '@/types/phishing';

const SUSPICIOUS_KEYWORDS = [
  'urgent', 'verify', 'suspended', 'click here', 'confirm', 'password',
  'account', 'security', 'expire', 'limited time', 'congratulations',
  'winner', 'claim', 'free', 'bonus', 'mpesa', 'paybill', 'lipa na',
  'kcb', 'equity', 'safaricom', 'airtel', 'nhif', 'kra'
];

const SUSPICIOUS_TLDS = ['.co.ke', '.tk', '.ml', '.ga', '.cf', '.gq'];

export function analyzePhishingContent(content: string, type: ScanType): PhishingAnalysis {
  let riskScore = 0;
  const indicators: string[] = [];
  const contentLower = content.toLowerCase();

  // URL Analysis
  if (type === 'url') {
    // Check for HTTPS
    if (!content.startsWith('https://')) {
      riskScore += 15;
      indicators.push('⚠️ Not using secure HTTPS connection');
    }

    // Check for suspicious TLDs
    if (SUSPICIOUS_TLDS.some(tld => content.includes(tld))) {
      riskScore += 20;
      indicators.push('🚨 Uses suspicious domain extension');
    }

    // Check for IP address in URL
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(content)) {
      riskScore += 25;
      indicators.push('🚨 URL contains IP address instead of domain name');
    }

    // Check for @ symbol (can hide real domain)
    if (content.includes('@')) {
      riskScore += 30;
      indicators.push('🚨 URL contains @ symbol (suspicious redirect)');
    }

    // Check URL length
    if (content.length > 75) {
      riskScore += 10;
      indicators.push('⚠️ Unusually long URL');
    }

    // Check for typosquatting patterns
    if (/(\w)\1{3,}/.test(content)) {
      riskScore += 15;
      indicators.push('⚠️ Repeated characters (possible typosquatting)');
    }
  }

  // Email/SMS Analysis
  if (type === 'email' || type === 'sms') {
    // Check for urgency/pressure tactics
    const urgencyWords = ['urgent', 'immediately', 'expire', 'suspended', 'limited time'];
    if (urgencyWords.some(word => contentLower.includes(word))) {
      riskScore += 15;
      indicators.push('⚠️ Uses urgency/pressure tactics');
    }

    // Check for personal information requests
    const personalInfoWords = ['password', 'pin', 'otp', 'verification code', 'account number'];
    if (personalInfoWords.some(word => contentLower.includes(word))) {
      riskScore += 20;
      indicators.push('🚨 Requests sensitive personal information');
    }

    // Check for poor grammar/spelling
    const grammarIssues = /\b(recieve|occured|definately|seperate)\b/i;
    if (grammarIssues.test(content)) {
      riskScore += 10;
      indicators.push('⚠️ Contains spelling/grammar errors');
    }
  }

  // General suspicious keywords check
  const foundKeywords = SUSPICIOUS_KEYWORDS.filter(keyword => 
    contentLower.includes(keyword)
  );
  if (foundKeywords.length > 0) {
    const keywordScore = Math.min(foundKeywords.length * 5, 20);
    riskScore += keywordScore;
    if (foundKeywords.length > 2) {
      indicators.push(`⚠️ Multiple suspicious keywords: ${foundKeywords.slice(0, 3).join(', ')}`);
    }
  }

  // Determine risk level
  let riskLevel: RiskLevel;
  let recommendation: string;

  if (riskScore >= 50) {
    riskLevel = 'high';
    recommendation = '🚨 HIGH RISK: Do not interact with this content. This appears to be a phishing attempt. Block and report immediately.';
  } else if (riskScore >= 30) {
    riskLevel = 'medium';
    recommendation = '⚠️ MEDIUM RISK: Exercise extreme caution. Verify the sender through official channels before taking any action.';
  } else if (riskScore >= 15) {
    riskLevel = 'low';
    recommendation = '⚠️ LOW RISK: Some suspicious elements detected. Double-check the source before proceeding.';
  } else {
    riskLevel = 'safe';
    recommendation = '✅ APPEARS SAFE: No major red flags detected. However, always remain vigilant online.';
  }

  return {
    riskScore: Math.min(riskScore, 100),
    riskLevel,
    indicators: indicators.length > 0 ? indicators : ['✓ No obvious red flags detected'],
    recommendation,
    details: {
      httpsEnabled: type === 'url' ? content.startsWith('https://') : undefined,
      urlLength: type === 'url' ? content.length : undefined,
      suspiciousKeywords: foundKeywords,
    }
  };
}

export function getRiskColor(riskLevel: RiskLevel): string {
  const colors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
    safe: 'bg-green-500'
  };
  return colors[riskLevel];
}

export function getRiskBadgeColor(riskLevel: RiskLevel): string {
  const colors = {
    high: 'bg-red-100 text-red-800 border-red-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-blue-100 text-blue-800 border-blue-300',
    safe: 'bg-green-100 text-green-800 border-green-300'
  };
  return colors[riskLevel];
}
