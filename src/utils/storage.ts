import { ScanResult, ThreatAlert } from '@/types/phishing';
import { supabase } from '@/integrations/supabase/client';

// Database-backed scan result functions
export async function getScanHistory(): Promise<ScanResult[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('scan_results')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Error fetching scan history:', error);
    return [];
  }

  return (data || []).map(item => ({
    id: item.id,
    type: item.scan_type as 'url' | 'email' | 'sms' | 'qr',
    content: item.content,
    timestamp: item.created_at,
    riskLevel: item.risk_level as 'high' | 'medium' | 'low',
    indicators: item.indicators || [],
    safetyMeasures: item.safety_measures || []
  }));
}

export async function saveScanResult(scan: ScanResult): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.error('User must be authenticated to save scan results');
    return;
  }

  const { error } = await supabase
    .from('scan_results')
    .insert({
      user_id: user.id,
      scan_type: scan.type,
      content: scan.content,
      risk_level: scan.riskLevel,
      indicators: scan.indicators || [],
      safety_measures: scan.safetyMeasures || []
    });

  if (error) {
    console.error('Error saving scan result:', error);
  }
}

export async function clearScanHistory(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('scan_results')
    .delete()
    .eq('user_id', user.id);

  if (error) {
    console.error('Error clearing scan history:', error);
  }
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
