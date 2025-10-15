import { useState } from 'react';
import { Bot, Send, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { analyzePhishingContent, getRiskBadgeColor } from '@/utils/phishingDetection';
import { saveScanResult } from '@/utils/storage';
import { ScanType, PhishingAnalysis } from '@/types/phishing';
import { toast } from 'sonner';

export default function Detector() {
  const [content, setContent] = useState('');
  const [scanType, setScanType] = useState<ScanType>('url');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PhishingAnalysis | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Please enter content to analyze');
      return;
    }

    setLoading(true);
    setResult(null);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const analysis = analyzePhishingContent(content, scanType);
    setResult(analysis);

    // Save to history
    saveScanResult({
      id: Date.now().toString(),
      content,
      type: scanType,
      riskLevel: analysis.riskLevel,
      riskScore: analysis.riskScore,
      timestamp: new Date().toISOString(),
      indicators: analysis.indicators,
      recommendation: analysis.recommendation,
    });

    setLoading(false);
    toast.success('Scan completed!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Bot className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">AI Phishing Detector</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Advanced AI-powered analysis to detect phishing attempts
        </p>
      </div>

      {/* Scanner Form */}
      <Card>
        <CardHeader>
          <CardTitle>Scan Content</CardTitle>
          <CardDescription>
            Enter a URL, email content, or SMS message to analyze for phishing indicators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="scan-type">Content Type</Label>
              <Select value={scanType} onValueChange={(value) => setScanType(value as ScanType)}>
                <SelectTrigger id="scan-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="url">URL/Link</SelectItem>
                  <SelectItem value="email">Email Content</SelectItem>
                  <SelectItem value="sms">SMS/Text Message</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content to Analyze</Label>
              <Textarea
                id="content"
                placeholder={
                  scanType === 'url'
                    ? 'https://example.com'
                    : scanType === 'email'
                    ? 'Paste email content here...'
                    : 'Paste SMS message here...'
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="resize-none"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Analyze Content
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <Card className="animate-fade-in">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Analysis Results</CardTitle>
              <Badge className={getRiskBadgeColor(result.riskLevel)}>
                {result.riskLevel.toUpperCase()} RISK
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Risk Score */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Risk Score</span>
                <span className="font-bold">{result.riskScore}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    result.riskLevel === 'high'
                      ? 'bg-red-500'
                      : result.riskLevel === 'medium'
                      ? 'bg-yellow-500'
                      : result.riskLevel === 'low'
                      ? 'bg-blue-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${result.riskScore}%` }}
                />
              </div>
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-lg bg-muted">
              <h3 className="font-semibold mb-2">Recommendation</h3>
              <p className="text-sm text-muted-foreground">{result.recommendation}</p>
            </div>

            {/* Indicators */}
            <div>
              <h3 className="font-semibold mb-3">Detected Indicators</h3>
              <div className="space-y-2">
                {result.indicators.map((indicator, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg bg-muted/50 text-sm"
                  >
                    {indicator}
                  </div>
                ))}
              </div>
            </div>

            {/* Details */}
            {result.details && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                {result.details.httpsEnabled !== undefined && (
                  <div>
                    <span className="text-sm text-muted-foreground">HTTPS</span>
                    <p className="font-medium">
                      {result.details.httpsEnabled ? '✓ Enabled' : '✗ Disabled'}
                    </p>
                  </div>
                )}
                {result.details.urlLength !== undefined && (
                  <div>
                    <span className="text-sm text-muted-foreground">URL Length</span>
                    <p className="font-medium">{result.details.urlLength} chars</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
