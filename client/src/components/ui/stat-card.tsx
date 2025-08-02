import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendLabel?: string;
  color: "blue" | "green" | "yellow" | "red";
}

const colorVariants = {
  blue: {
    icon: "bg-blue-100 text-blue-600",
    trend: "text-green-600",
  },
  green: {
    icon: "bg-green-100 text-green-600",
    trend: "text-green-600",
  },
  yellow: {
    icon: "bg-yellow-100 text-yellow-600",
    trend: "text-green-600",
  },
  red: {
    icon: "bg-red-100 text-red-600",
    trend: "text-red-600",
  },
};

export default function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendLabel, 
  color 
}: StatCardProps) {
  const colorClasses = colorVariants[color];

  return (
    <Card className="border border-gray-100">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900 number">{value}</p>
          </div>
          <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center", colorClasses.icon)}>
            <Icon size={24} />
          </div>
        </div>
        {trend && trendLabel && (
          <div className="flex items-center mt-4">
            <span className={cn("text-sm font-medium", colorClasses.trend)}>
              {trend}
            </span>
            <span className="text-gray-600 text-sm mr-2">{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
