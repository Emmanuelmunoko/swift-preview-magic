import { useState, useEffect } from 'react';
import { FileText, Trash2, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getScanHistory, clearScanHistory } from '@/utils/storage';
import { toast } from 'sonner';
import { ScanResult } from '@/types/phishing';

export default function Reports() {
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      const history = await getScanHistory();
      setScanHistory(history);
      setLoading(false);
    };
    loadHistory();
  }, []);

  const handleClearHistory = async () => {
    if (confirm('Are you sure you want to clear all scan history?')) {
      await clearScanHistory();
      toast.success('Scan history cleared');
      const history = await getScanHistory();
      setScanHistory(history);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(scanHistory, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `phisheye-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    toast.success('Report exported successfully');
  };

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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
        <p className="text-center text-muted-foreground">Loading scan history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Scan Reports</h1>
          <p className="text-lg text-muted-foreground">
            View and manage your scanning history
          </p>
        </div>
        <div className="flex space-x-2">
          {scanHistory.length > 0 && (
            <>
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="destructive" onClick={handleClearHistory}>
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Stats */}
      {scanHistory.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">{scanHistory.length}</p>
                <p className="text-sm text-muted-foreground">Total Scans</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-500">
                  {scanHistory.filter(s => s.riskLevel === 'high').length}
                </p>
                <p className="text-sm text-muted-foreground">High Risk</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-yellow-500">
                  {scanHistory.filter(s => s.riskLevel === 'medium').length}
                </p>
                <p className="text-sm text-muted-foreground">Medium Risk</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-500">
                  {scanHistory.filter(s => s.riskLevel === 'safe' || s.riskLevel === 'low').length}
                </p>
                <p className="text-sm text-muted-foreground">Safe</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan History */}
      {scanHistory.length === 0 ? (
        <Card>
          <CardHeader>
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="mb-2">No Scans Yet</CardTitle>
              <CardDescription>
                Your scan history will appear here once you start analyzing content
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {scanHistory.map((scan) => (
            <Card key={scan.id} className="hover:shadow-lg transition-shadow animate-fade-in">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap">
                      <Badge variant={getRiskBadgeVariant(scan.riskLevel)}>
                        {scan.riskLevel.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">{scan.type.toUpperCase()}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(scan.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{scan.content}</p>
                  </div>
                  <div className="ml-4 text-right flex-shrink-0">
                    <p className="text-2xl font-bold text-foreground">{scan.riskScore}%</p>
                    <p className="text-xs text-muted-foreground">Risk Score</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-sm font-medium mb-1">Recommendation</p>
                  <p className="text-sm text-muted-foreground">{scan.recommendation}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Indicators Detected</p>
                  <div className="space-y-1">
                    {scan.indicators.map((indicator, index) => (
                      <div key={index} className="text-sm text-muted-foreground">
                        • {indicator}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
