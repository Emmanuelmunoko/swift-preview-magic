import { AlertTriangle, Clock, MapPin, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThreatAlert } from '@/types/phishing';

interface ThreatAlertCardProps {
  alert: ThreatAlert;
}

export default function ThreatAlertCard({ alert }: ThreatAlertCardProps) {
  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const hours = Math.floor((Date.now() - new Date(timestamp).getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  return (
    <Card className={alert.type === 'high' ? 'animate-pulse-alert border-destructive' : ''}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className={`w-5 h-5 ${alert.type === 'high' ? 'text-destructive' : 'text-warning'}`} />
            <CardTitle className="text-lg">{alert.title}</CardTitle>
          </div>
          <Badge variant={getBadgeVariant(alert.type)}>
            {alert.type.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{alert.description}</p>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <MapPin className="w-3 h-3" />
            <span>{alert.region}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-3 h-3" />
            <span>{alert.reports} reports</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{getTimeAgo(alert.timestamp)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
