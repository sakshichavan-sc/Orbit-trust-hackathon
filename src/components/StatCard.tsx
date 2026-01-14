/**
 * Stat Card Component
 * ===================
 * 
 * Displays a single statistic with icon, value, and label.
 * Used in the dashboard for key metrics.
 */

import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  trend?: string;
  variant?: "default" | "success" | "warning";
}

export function StatCard({
  icon: Icon,
  value,
  label,
  trend,
  variant = "default",
}: StatCardProps) {
  const variantClasses = {
    default: "border-border",
    success: "border-success/50",
    warning: "border-warning/50",
  };

  return (
    <div
      className={`space-card p-6 border ${variantClasses[variant]} hover:border-primary/50 transition-colors`}
    >
      <div className="flex items-start justify-between">
        <div className="p-2 rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        {trend && (
          <span className="text-xs text-success font-medium">{trend}</span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-display font-bold">{value}</p>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
      </div>
    </div>
  );
}
