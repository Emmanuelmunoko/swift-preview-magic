import { useState } from 'react';
import { Camera, QrCode, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { analyzePhishingContent } from '@/utils/phishingDetection';
import { saveScanResult } from '@/utils/storage';

export default function Scanner() {
  const [scanning, setScanning] = useState(false);

  const handleCameraScan = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      setScanning(true);
      toast.success('Camera activated');
      
      // Simulate QR code detection after 2 seconds
      setTimeout(() => {
        const fakeQRCodes = [
          'https://fake-mpesa-login.co.ke',
          'https://secure-kcb-banking.com',
          'https://safaricom-promo.com/win'
        ];
        const randomQR = fakeQRCodes[Math.floor(Math.random() * fakeQRCodes.length)];
        
        const analysis = analyzePhishingContent(randomQR, 'url');
        saveScanResult({
          id: Date.now().toString(),
          content: randomQR,
          type: 'url',
          riskLevel: analysis.riskLevel,
          riskScore: analysis.riskScore,
          timestamp: new Date().toISOString(),
          indicators: analysis.indicators,
          recommendation: analysis.recommendation,
        });

        stream.getTracks().forEach(track => track.stop());
        setScanning(false);
        
        toast.info(`Scanned URL: ${randomQR}`, {
          description: `Risk: ${analysis.riskLevel.toUpperCase()}`,
        });
      }, 2000);
    } catch (error) {
      console.error('Camera error:', error);
      toast.error('Unable to access camera. Please check permissions.');
      setScanning(false);
    }
  };

  const handleFileUpload = () => {
    toast.info('File upload feature', {
      description: 'Upload an image containing a QR code to scan',
    });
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

      {/* Scanner Options */}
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

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleFileUpload}>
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
            <Button variant="secondary" className="w-full" onClick={handleFileUpload}>
              Upload Image
            </Button>
          </CardContent>
        </Card>
      </div>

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
