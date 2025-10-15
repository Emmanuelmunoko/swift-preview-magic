import { ScanResult, ThreatAlert } from '@/types/phishing';

const STORAGE_KEYS = {
  SCAN_HISTORY: 'phishEye_scanHistory',
  USER_ID: 'phishEye_userId',
  THREAT_ALERTS: 'phishEye_threatAlerts'
} as const;

export function getLocalStorageData<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
}

export function setLocalStorageData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
  }
}

export function getUserId(): string {
  let userId = localStorage.getItem(STORAGE_KEYS.USER_ID);
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
  }
  return userId;
}

export function getScanHistory(): ScanResult[] {
  return getLocalStorageData(STORAGE_KEYS.SCAN_HISTORY, []);
}

export function saveScanResult(scan: ScanResult): void {
  const history = getScanHistory();
  history.unshift(scan);
  // Keep only last 50 scans
  const trimmedHistory = history.slice(0, 50);
  setLocalStorageData(STORAGE_KEYS.SCAN_HISTORY, trimmedHistory);
}

export function clearScanHistory(): void {
  setLocalStorageData(STORAGE_KEYS.SCAN_HISTORY, []);
}

export const threatIntelligence: ThreatAlert[] = [
  {
    id: 1,
    type: 'high',
    title: 'M-Pesa Smishing Surge',
    description: 'Active campaign sending fake "account suspension" SMS',
    region: 'Nairobi, Mombasa',
    reports: 247,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    type: 'medium',
    title: 'Fake KCB Online Banking',
    description: 'New phishing sites mimicking KCB internet banking',
    region: 'Nationwide',
    reports: 89,
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    type: 'high',
    title: 'WhatsApp Investment Scams',
    description: 'Fake investment opportunities targeting groups',
    region: 'Central Kenya',
    reports: 156,
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

export function getActiveAlerts(): ThreatAlert[] {
  return threatIntelligence.filter(alert => {
    const alertTime = new Date(alert.timestamp);
    const hoursAgo = (Date.now() - alertTime.getTime()) / (1000 * 60 * 60);
    return hoursAgo < 24;
  });
}
