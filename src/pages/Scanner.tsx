import { useState, useRef, useEffect } from 'react';
import { Camera, QrCode, Upload, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { analyzePhishingContent } from '@/utils/phishingDetection';
import { saveScanResult } from '@/utils/storage';
import { Html5Qrcode } from 'html5-qrcode';

export default function Scanner() {
  const [scanning, setScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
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

    toast.info(`Scanned URL: ${decodedText}`, {
      description: `Risk: ${analysis.riskLevel.toUpperCase()}`,
    });

    stopCamera();
  };

  const handleCameraScan = async () => {
    try {
      setCameraActive(true);
      setScanning(true);
      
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
    } catch (error) {
      console.error('File scan error:', error);
      toast.error('No QR code found in the image');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Camera className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">QR & Camera Scanner</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Scan QR codes and images to detect suspicious links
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

      {/* Hidden div for file scanning */}
      <div id="qr-file-reader" style={{ display: 'none' }}></div>

      {/* Scanner Options */}
      {!cameraActive && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleCameraScan}>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <QrCode className="w-8 h-8 text-primary" />
            </div>
            <CardTitle>Scan QR Code</CardTitle>
            <CardDescription>
              Use your camera to scan QR codes in real-time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              disabled={scanning}
              onClick={handleCameraScan}
            >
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
            <CardDescription>
              Upload a photo containing a QR code to analyze
            </CardDescription>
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

      {/* Information */}
      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-sm font-bold text-primary">1</span>
            </div>
            <div>
              <h3 className="font-semibold mb-1">Scan or Upload</h3>
              <p className="text-sm text-muted-foreground">
                Use your camera to scan a QR code or upload an image containing one
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-sm font-bold text-primary">2</span>
            </div>
            <div>
              <h3 className="font-semibold mb-1">AI Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Our AI instantly analyzes the URL for phishing indicators
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-sm font-bold text-primary">3</span>
            </div>
            <div>
              <h3 className="font-semibold mb-1">Get Results</h3>
              <p className="text-sm text-muted-foreground">
                Receive immediate feedback on the safety of the link
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
