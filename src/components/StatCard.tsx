import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  trend?: string;
  gradient?: boolean;
}

export default function StatCard({ icon: Icon, title, value, trend, gradient }: StatCardProps) {
  return (
    <Card className={gradient ? 'card-gradient text-white border-0' : ''}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <Icon className={`w-8 h-8 ${gradient ? 'text-white' : 'text-primary'}`} />
          {trend && (
            <span className={`text-sm font-medium ${gradient ? 'text-white/80' : 'text-muted-foreground'}`}>
              {trend}
            </span>
          )}
        </div>
        <div className="space-y-1">
          <p className={`text-3xl font-bold ${gradient ? 'text-white' : 'text-foreground'}`}>
            {value}
          </p>
          <p className={`text-sm ${gradient ? 'text-white/80' : 'text-muted-foreground'}`}>
            {title}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
