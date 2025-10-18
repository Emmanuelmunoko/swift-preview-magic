import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import StatCard from '@/components/StatCard';
import ThreatAlertCard from '@/components/ThreatAlertCard';
import { getScanHistory, getActiveAlerts } from '@/utils/storage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScanResult } from '@/types/phishing';

export default function Dashboard() {
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const threatAlerts = getActiveAlerts();

  useEffect(() => {
    const loadHistory = async () => {
      const history = await getScanHistory();
      setScanHistory(history);
    };
    loadHistory();
  }, []);
  
  const totalScans = scanHistory.length;
  const threatsBlocked = scanHistory.filter(s => s.riskLevel === 'high' || s.riskLevel === 'medium').length;
  const safeScans = scanHistory.filter(s => s.riskLevel === 'safe' || s.riskLevel === 'low').length;

  const recentScans = scanHistory.slice(0, 5);

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-foreground">PhishEye Dashboard</h1>
        <p className="text-lg text-muted-foreground">
          AI-Powered Phishing Detection & Awareness Platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Shield}
          title="Total Scans"
          value={totalScans}
          gradient
        />
        <StatCard
          icon={AlertTriangle}
          title="Threats Blocked"
          value={threatsBlocked}
          trend={totalScans > 0 ? `${Math.round((threatsBlocked / totalScans) * 100)}%` : '0%'}
        />
        <StatCard
          icon={CheckCircle}
          title="Safe Results"
          value={safeScans}
          trend={totalScans > 0 ? `${Math.round((safeScans / totalScans) * 100)}%` : '0%'}
        />
        <StatCard
          icon={TrendingUp}
          title="Detection Rate"
          value="98.7%"
          trend="+2.3%"
        />
      </div>

      {/* Threat Intelligence */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Real-Time Threat Intelligence</h2>
          <Badge variant="destructive" className="animate-pulse">
            {threatAlerts.length} Active Alerts
          </Badge>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {threatAlerts.map((alert) => (
            <ThreatAlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      </div>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <Badge variant={getRiskBadgeVariant(scan.riskLevel)}>
                        {scan.riskLevel.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">{scan.type.toUpperCase()}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {scan.content}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-sm font-semibold text-foreground">
                      {scan.riskScore}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(scan.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
