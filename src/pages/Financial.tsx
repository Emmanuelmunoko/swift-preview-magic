import { useState, useEffect } from 'react';
import { Shield, CreditCard, Lock, Smartphone, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const protectionTips = [
  {
    icon: Lock,
    title: 'Enable Two-Factor Authentication',
    description: 'Add an extra layer of security to your online banking and M-Pesa accounts.',
    steps: [
      'Go to your bank\'s security settings',
      'Enable 2FA/OTP verification',
      'Use authenticator apps when possible'
    ]
  },
  {
    icon: Smartphone,
    title: 'Secure Your Mobile Money',
    description: 'Protect your M-Pesa, Airtel Money, and other mobile money accounts.',
    steps: [
      'Never share your PIN with anyone',
      'Set transaction alerts',
      'Register only your personal SIM card',
      'Use biometric authentication if available'
    ]
  },
  {
    icon: CreditCard,
    title: 'Monitor Your Transactions',
    description: 'Regular monitoring helps detect unauthorized activity quickly.',
    steps: [
      'Check statements regularly',
      'Enable SMS alerts for all transactions',
      'Report suspicious activity immediately',
      'Set spending limits where possible'
    ]
  }
];

// ✅ Real contacts for major financial institutions in Kenya
const emergencyContacts = [
  { service: 'Safaricom M-Pesa', number: '234' },
  { service: 'Airtel Money', number: '100' },
  { service: 'Telkom T-Kash', number: '160' },
  { service: 'Equity Bank', number: '+254 763 063 000' },
  { service: 'KCB Bank', number: '+254 711 087 000' },
  { service: 'Co-operative Bank', number: '+254 711 049 000' },
  { service: 'Absa Bank Kenya', number: '+254 203 908 000' },
  { service: 'NCBA Bank', number: '+254 711 056 444' },
  { service: 'Stanbic Bank', number: '+254 203 263 888' },
  { service: 'Central Bank of Kenya (Fraud Desk)', number: '+254 202 860 000' }
];

export default function Financial() {
  const [showContacts, setShowContacts] = useState(false);

  // ⏱ Show emergency contacts after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContacts(true);
    }, 2000); // changed from 7000 → 2000 (2 seconds)
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Shield className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">Financial Protection</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Secure your financial accounts and mobile money platforms
        </p>
      </div>

      {/* Alert Banner */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Important Reminder</AlertTitle>
        <AlertDescription>
          No legitimate financial institution will ever ask for your PIN, password, or OTP via phone, email, or SMS.
          If someone asks for these details, it's a scam.
        </AlertDescription>
      </Alert>

      {/* Protection Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {protectionTips.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{tip.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{tip.description}</p>
                <div className="space-y-2">
                  {tip.steps.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex items-start space-x-2">
                      <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-success">✓</span>
                      </div>
                      <p className="text-sm">{step}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Best Practices */}
      <Card>
        <CardHeader>
          <CardTitle>Mobile Money Best Practices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-success flex items-center space-x-2">
                <span className="text-lg">✓</span>
                <span>DO</span>
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Verify recipient details before sending money</li>
                <li>Keep your phone number private</li>
                <li>Use official apps from verified sources</li>
                <li>Change your PIN regularly</li>
                <li>Keep your app and phone OS updated</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold text-destructive flex items-center space-x-2">
                <span className="text-lg">✗</span>
                <span>DON'T</span>
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Share your PIN or password with anyone</li>
                <li>Click on suspicious links in SMS</li>
                <li>Use public WiFi for financial transactions</li>
                <li>Save your PIN on your phone</li>
                <li>Ignore transaction alerts</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contacts (2s delayed display) */}
      {showContacts && (
        <Card className="card-gradient text-white animate-fade-in">
          <CardHeader>
            <CardTitle>Emergency Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-white/80 mb-4">
              If you suspect fraudulent activity, contact these numbers immediately:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {emergencyContacts.map((contact, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/10">
                  <span className="text-sm font-medium">{contact.service}</span>
                  <span className="text-sm font-mono">{contact.number}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
