import { useState, useRef, useEffect } from 'react';
import { Camera, QrCode, Upload, X, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { analyzePhishingContent } from '@/utils/phishingDetection';
import { saveScanResult } from '@/utils/storage';
import { Html5Qrcode } from 'html5-qrcode';

export default function Scanner() {
  const [scanning, setScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState<null | {
    content: string;
    riskLevel: string;
    riskScore: number;
    recommendation: string;
  }>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const handleQRCodeSuccess = async (decodedText: string) => {
    const analysis = analyzePhishingContent(decodedText, 'url');

    // Save results
    await saveScanResult({
      id: Date.now().toString(),
      content: decodedText,
      type: 'url',
      riskLevel: analysis.riskLevel,
      riskScore: analysis.riskScore,
      timestamp: new Date().toISOString(),
      indicators: analysis.indicators,
      recommendation: analysis.recommendation,
    });

    // Show toast + update state for UI
    toast.info(`Scanned URL: ${decodedText}`, {
      description: `Risk: ${analysis.riskLevel.toUpperCase()}`,
    });

    setScanResult({
      content: decodedText,
      riskLevel: analysis.riskLevel,
      riskScore: analysis.riskScore,
      recommendation: analysis.recommendation,
    });

    stopCamera();
  };

  const handleCameraScan = async () => {
    try {
      setCameraActive(true);
      setScanning(true);
      setScanResult(null);

      const html5QrCode = new Html5Qrcode("qr-reader");
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        handleQRCodeSuccess,
        undefined
      );

      toast.success('Camera activated - scan a QR code');
    } catch (error) {
      console.error('Camera error:', error);
      toast.error('Unable to access camera. Please check permissions.');
      setCameraActive(false);
      setScanning(false);
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (error) {
        console.error('Error stopping camera:', error);
      }
    }
    setCameraActive(false);
    setScanning(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const html5QrCode = new Html5Qrcode("qr-file-reader");
      const result = await html5QrCode.scanFile(file, true);

      const analysis = analyzePhishingContent(result, 'url');
      await saveScanResult({
        id: Date.now().toString(),
        content: result,
        type: 'url',
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        timestamp: new Date().toISOString(),
        indicators: analysis.indicators,
        recommendation: analysis.recommendation,
      });

      toast.info(`Scanned URL: ${result}`, {
        description: `Risk: ${analysis.riskLevel.toUpperCase()}`,
      });

      setScanResult({
        content: result,
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        recommendation: analysis.recommendation,
      });
    } catch (error) {
      console.error('File scan error:', error);
      toast.error('No QR code found in the image');
    }
  };

  const riskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-700 bg-yellow-100';
      default: return 'text-green-700 bg-green-100';
    }
  };

  const riskIcon = (level: string) => {
    if (level.toLowerCase() === 'high') return <ShieldAlert className="text-red-600" />;
    return <ShieldCheck className="text-green-600" />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Camera className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">QR & Image Scanner</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Scan QR codes and images to detect phishing or suspicious links
        </p>
      </div>

      {/* Camera View */}
      {cameraActive && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Camera Active</CardTitle>
              <Button variant="ghost" size="icon" onClick={stopCamera}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div id="qr-reader" ref={videoContainerRef} className="w-full"></div>
          </CardContent>
        </Card>
      )}

      {/* Hidden file scan area */}
      <div id="qr-file-reader" style={{ display: 'none' }}></div>

      {/* Scanner Options */}
      {!cameraActive && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleCameraScan}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <QrCode className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>Scan via Camera</CardTitle>
              <CardDescription>
                Open your device camera to scan a QR code directly
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled={scanning}>
                {scanning ? 'Scanning...' : 'Open Camera'}
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>Upload Image</CardTitle>
              <CardDescription>Upload an image containing a QR code to analyze</CardDescription>
            </CardHeader>
            <CardContent>
              <label htmlFor="file-upload" className="block">
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button variant="secondary" className="w-full" asChild>
                  <span>Upload Image</span>
                </Button>
              </label>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan Results */}
      {scanResult && (
        <Card className="border-t-4 mt-4" 
          style={{
            borderTopColor: scanResult.riskLevel === 'high' ? '#dc2626' :
              scanResult.riskLevel === 'medium' ? '#f59e0b' : '#16a34a'
          }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {riskIcon(scanResult.riskLevel)}
              Scan Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p><strong>Content:</strong> <span className="break-all">{scanResult.content}</span></p>
            <p>
              <strong>Risk Level:</strong>{' '}
              <span className={`px-2 py-1 rounded ${riskColor(scanResult.riskLevel)}`}>
                {scanResult.riskLevel.toUpperCase()}
              </span>
            </p>
            <p><strong>Risk Score:</strong> {scanResult.riskScore}/100</p>
            <p><strong>Recommendation:</strong> {scanResult.recommendation}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
