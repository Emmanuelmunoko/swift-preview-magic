import { Shield, AlertTriangle, Eye, Link, Mail, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const phishingTips = [
  {
    icon: Link,
    title: 'Check URLs Carefully',
    description: 'Hover over links before clicking. Look for misspellings, extra characters, or suspicious domains.',
    example: 'paypa1.com instead of paypal.com'
  },
  {
    icon: Mail,
    title: 'Verify Sender Email',
    description: 'Check the full email address, not just the display name. Be wary of emails from public domains (gmail, yahoo) claiming to be from companies.',
    example: 'support@company-security.com instead of support@company.com'
  },
  {
    icon: AlertTriangle,
    title: 'Urgency Red Flag',
    description: 'Phishing attempts often create false urgency. Legitimate companies rarely require immediate action.',
    example: '"Your account will be suspended in 24 hours!"'
  },
  {
    icon: Shield,
    title: 'Never Share Sensitive Info',
    description: 'Banks and legitimate services will never ask for your password, PIN, or OTP via email or SMS.',
    example: 'No legitimate company will ask for your PIN via text'
  }
];

const commonScams = [
  {
    type: 'M-Pesa Scams',
    warning: 'Fake M-Pesa messages claiming account issues',
    protection: 'Safaricom will never ask for your PIN. Always verify through official channels.'
  },
  {
    type: 'Bank Phishing',
    warning: 'Emails mimicking KCB, Equity, or other banks',
    protection: 'Access your bank account directly through the official app, not email links.'
  },
  {
    type: 'Social Media',
    warning: 'Fake investment opportunities on WhatsApp/Facebook',
    protection: 'Verify investment opportunities through licensed financial institutions.'
  },
  {
    type: 'Prize/Lottery Scams',
    warning: 'Messages about winning prizes you never entered',
    protection: 'Legitimate prizes don\'t require advance payment or personal information.'
  }
];

export default function Awareness() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Eye className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">Phishing Awareness</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Learn to identify and protect yourself from phishing attacks
        </p>
      </div>

      {/* Key Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {phishingTips.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{tip.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{tip.description}</p>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs font-mono text-destructive">❌ Example: {tip.example}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Common Scams */}
      <Card>
        <CardHeader>
          <CardTitle>Common Scams in Kenya</CardTitle>
          <CardDescription>
            Be aware of these prevalent phishing tactics targeting Kenyans
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {commonScams.map((scam, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <span className="font-semibold">{scam.type}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-3">
                  <div>
                    <p className="text-sm font-medium text-destructive mb-1">⚠️ Warning Sign:</p>
                    <p className="text-sm text-muted-foreground">{scam.warning}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-success mb-1">✓ Protection:</p>
                    <p className="text-sm text-muted-foreground">{scam.protection}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Quick Reference */}
      <Card className="card-gradient text-white">
        <CardHeader>
          <CardTitle>Quick Reference: Red Flags</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Urgent or threatening language',
              'Requests for personal information',
              'Poor grammar or spelling',
              'Suspicious sender addresses',
              'Too good to be true offers',
              'Unexpected attachments',
              'Pressure to act immediately',
              'Mismatched URLs'
            ].map((flag, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                <span className="text-sm">{flag}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
