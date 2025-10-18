import { ScanResult, ThreatAlert } from '@/types/phishing';
import { supabase } from '@/integrations/supabase/client';

export async function getScanHistory(): Promise<ScanResult[]> {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session?.user) {
      return [];
    }

    const { data, error } = await supabase
      .from('scan_results')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching scan history:', error);
      return [];
    }

    return (data || []).map(item => ({
      id: item.id,
      content: item.content,
      type: item.scan_type as 'url' | 'email' | 'sms',
      riskLevel: item.risk_level as 'high' | 'medium' | 'low' | 'safe',
      riskScore: item.risk_level === 'high' ? 85 : item.risk_level === 'medium' ? 55 : 25,
      timestamp: item.created_at,
      indicators: Array.isArray(item.indicators) ? item.indicators as string[] : [],
      recommendation: Array.isArray(item.safety_measures) && item.safety_measures.length > 0 
        ? (item.safety_measures[0] as string) 
        : 'No recommendation available'
    }));
  } catch (error) {
    console.error('Error in getScanHistory:', error);
    return [];
  }
}

export async function saveScanResult(scan: ScanResult): Promise<void> {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session?.user) {
      console.error('No authenticated user');
      return;
    }

    const { error } = await supabase
      .from('scan_results')
      .insert({
        user_id: session.session.user.id,
        scan_type: scan.type,
        content: scan.content,
        risk_level: scan.riskLevel,
        indicators: scan.indicators,
        safety_measures: [scan.recommendation]
      });

    if (error) {
      console.error('Error saving scan result:', error);
    }
  } catch (error) {
    console.error('Error in saveScanResult:', error);
  }
}

export async function clearScanHistory(): Promise<void> {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session?.user) {
      return;
    }

    const { error } = await supabase
      .from('scan_results')
      .delete()
      .eq('user_id', session.session.user.id);

    if (error) {
      console.error('Error clearing scan history:', error);
    }
  } catch (error) {
    console.error('Error in clearScanHistory:', error);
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
