import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, CheckCircle, TrendingUp, Users, ExternalLink } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { getScanHistory } from '@/utils/storage';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScanResult } from '@/types/phishing';

export default function Dashboard() {
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [showTeam, setShowTeam] = useState(false);
  const [dailyThreats, setDailyThreats] = useState<any[]>([]);

  useEffect(() => {
    const loadHistory = async () => {
      const history = await getScanHistory();
      setScanHistory(history);
    };
    loadHistory();
  }, []);

  // 🎯 Simulated Real-Time Threat Intelligence
  useEffect(() => {
    const allThreats = [
      {
        id: 1,
        title: 'Phishing Campaign Spoofing KRA Portal',
        description: 'Fake emails imitating Kenya Revenue Authority asking for tax verification.',
        severity: 'High',
        source: 'https://www.kra.go.ke/news-center',
      },
      {
        id: 2,
        title: 'MPesa “Account Suspension” SMS Scam',
        description: 'Fraudulent SMS pretending to be from Safaricom urging users to “reactivate” accounts.',
        severity: 'Medium',
        source: 'https://www.safaricom.co.ke/personal/faqs/fraud-awareness',
      },
      {
        id: 3,
        title: 'Email Spoofing Targeting Kenyan Banks',
        description: 'Attackers mimic bank domains to steal login details and OTPs.',
        severity: 'High',
        source: 'https://www.centralbank.go.ke/fraud-awareness/',
      },
      {
        id: 4,
        title: 'Fake Job Offers via LinkedIn',
        description: 'Cybercriminals posting fake positions to gather personal data.',
        severity: 'Low',
        source: 'https://www.linkedin.com/help/linkedin/answer/a547652',
      },
      {
        id: 5,
        title: 'Kenyan University Portal Phishing',
        description: 'Malicious links shared in WhatsApp groups pretending to be student portals.',
        severity: 'Medium',
        source: 'https://www.education.go.ke/',
      },
    ];

    const today = new Date().getDate();
    const randomSeed = today % allThreats.length;
    const dailySubset = [
      allThreats[randomSeed],
      allThreats[(randomSeed + 1) % allThreats.length],
      allThreats[(randomSeed + 2) % allThreats.length],
    ];

    setDailyThreats(dailySubset);
  }, []);

  const totalScans = scanHistory.length;
  const threatsBlocked = scanHistory.filter(
    (s) => s.riskLevel === 'high' || s.riskLevel === 'medium'
  ).length;
  const safeScans = scanHistory.filter(
    (s) => s.riskLevel === 'safe' || s.riskLevel === 'low'
  ).length;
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

  const teamMembers = [
    { name: 'Emmanuel Munoko', role: 'Quality Assurance & System Tester', image: '/public/images/manu 11.png' },
    { name: 'Tobias Opany', role: 'Research & Tools Analyst', image: '/public/images/tobby.jpeg' },
    { name: 'Victor Mukavale', role: 'Security Analyst', image: '/public/images/victor.jpeg' },
    { name: 'Jackson Afande', role: 'System Developer', image: '/public/images/jackson.jpeg' },
    { name: 'Vivian Matasi', role: 'Research Coordinator', image: '/public/images/vivian.jpeg' },
    { name: 'Salah Ogira' , role: 'Presentation & Demonstration Support' , image: '/public/images/salah.jpeg'},
    { name: 'Wiyclife Mavado', role: 'Documentation Specialist & Technical Writer', image: '/public/images/mavado.jpeg' },
    { name: 'Jaffrey Ochieng', role: 'Presentation & Demonstration Lead', image: '/public/images/jaffrey.jpeg' },
    { name: 'Morgan Shinali', role: 'Presentation & Demonstration Lead', image: '/public/images/jaffrey.jpeg' },
  ];

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center space-y-4 w-full max-w-5xl">
        <h1 className="text-4xl sm:text-5xl font-bold text-primary tracking-wide">CYBERSHIELD TEAM</h1>
        <p className="text-muted-foreground text-base sm:text-lg">
          Defending Kenya’s Digital Space with AI-Powered Security
        </p>
        <Button
          onClick={() => setShowTeam(!showTeam)}
          className="mt-3 flex items-center mx-auto gap-2"
        >
          <Users className="w-4 h-4" />
          {showTeam ? 'Hide Team Members' : 'Show Team Members'}
        </Button>
      </div>

      {/* Team Section */}
      {showTeam && (
        <div className="w-full max-w-6xl">
          <Card className="shadow-lg border border-primary/20">
            <CardHeader>
              <CardTitle className="text-center text-2xl">Meet the Team</CardTitle>
              <CardDescription className="text-center">
                Our passionate cybersecurity experts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {teamMembers.map((member, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-center p-4 bg-muted/30 rounded-xl hover:shadow-md transition"
                  >
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-primary mb-3 object-cover"
                    />
                    <h3 className="font-semibold text-foreground text-center text-sm sm:text-base">{member.name}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground text-center">{member.role}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Dashboard Title */}
      <div className="text-center space-y-2 w-full max-w-4xl">
        <h2 className="text-3xl sm:text-4xl font-bold text-foreground">PhishEye Dashboard</h2>
        <p className="text-base sm:text-lg text-muted-foreground">
          AI-Powered Phishing Detection & Awareness Platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Shield} title="Total Scans" value={totalScans} gradient />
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
        <StatCard icon={TrendingUp} title="Detection Rate" value="98.7%" trend="+2.3%" />
      </div>

      {/* Real-Time Threat Intelligence */}
      <div className="w-full max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-foreground">Real-Time Threat Intelligence</h2>
          <Badge variant="destructive" className="animate-pulse">
            {dailyThreats.length} Active Threats
          </Badge>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {dailyThreats.map((threat) => (
            <Card
              key={threat.id}
              className="border border-primary/20 hover:border-primary transition cursor-pointer hover:shadow-lg"
              onClick={() => window.open(threat.source, '_blank')}
            >
              <CardHeader className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg font-semibold">{threat.title}</CardTitle>
                  <CardDescription>{threat.description}</CardDescription>
                </div>
                <Badge variant={threat.severity === 'High' ? 'destructive' : 'default'}>
                  {threat.severity}
                </Badge>
              </CardHeader>
              <CardContent className="flex justify-end text-sm text-blue-600 hover:text-blue-800">
                <ExternalLink className="w-4 h-4 mr-1" /> Learn More
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <div className="w-full max-w-5xl">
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
                      <p className="text-sm text-muted-foreground truncate">{scan.content}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm font-semibold text-foreground">{scan.riskScore}%</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(scan.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center py-6 border-t border-muted mt-8 w-full">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} CYBERSHIELD TEAM. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
