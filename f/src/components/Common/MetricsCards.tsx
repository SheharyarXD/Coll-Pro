import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import React from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
}

/**
 * Format large numbers and long decimals for display
 */
const formatMetricValue = (value: string | number): { display: string; full: string } => {
  let numValue: number;
  let currencySuffix = '';
  
  if (typeof value === 'string') {
    // Extract suffix (anything after the last digit)
    const trimmedValue = value.trim();
    const suffixMatch = trimmedValue.match(/[^\d\s.-]+$/);
    if (suffixMatch) {
      currencySuffix = ' ' + suffixMatch[0].trim();
    }
    
    // Remove spaces and non-numeric characters (keep dots and minus for decimals)
    const cleanedValue = value.replace(/\s+/g, '').replace(/[^\d.-]/g, '');
    numValue = parseFloat(cleanedValue);
  } else {
    numValue = value;
  }
  
  // If it's not a valid number, return as is
  if (isNaN(numValue)) {
    return { display: String(value), full: String(value) };
  }
  
  const absValue = Math.abs(numValue);
  const isNegative = numValue < 0;
  const sign = isNegative ? '-' : '';
  
  // Format large numbers with abbreviations
  if (absValue >= 1_000_000_000) {
    return {
      display: `${sign}${(absValue / 1_000_000_000).toFixed(1)}B${currencySuffix}`,
      full: numValue.toLocaleString() + currencySuffix
    };
  } else if (absValue >= 1_000_000) {
    return {
      display: `${sign}${(absValue / 1_000_000).toFixed(1)}M${currencySuffix}`,
      full: numValue.toLocaleString() + currencySuffix
    };
  } else if (absValue >= 1_000) {
    return {
      display: `${sign}${(absValue / 1_000).toFixed(1)}K${currencySuffix}`,
      full: numValue.toLocaleString() + currencySuffix
    };
  }
  
  // Handle very small decimals (close to zero)
  if (absValue > 0 && absValue < 0.01) {
    return {
      display: `${sign}${absValue.toExponential(2)}${currencySuffix}`,
      full: String(numValue) + currencySuffix
    };
  }
  
  // Handle regular decimals
  if (absValue % 1 !== 0) {
    return {
      display: `${sign}${absValue.toFixed(2)}${currencySuffix}`,
      full: String(numValue) + currencySuffix
    };
  }
  
  // Regular numbers
  return {
    display: numValue.toLocaleString() + currencySuffix,
    full: String(numValue) + currencySuffix
  };
};

interface MetricsCardsProps {
  metrics: MetricCardProps[];
}

/**
 * Metrics cards component
 *
 * Displays key performance indicators in a card layout
 */
export const MetricsCards: React.FC<MetricsCardsProps> = ({ metrics }) => {  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        const formattedValue = formatMetricValue(metric.value);

        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600">
                    {metric.title}
                  </p>
                  <p 
                    className="text-2xl font-bold text-gray-900" 
                    title={formattedValue.full}
                  >
                    {formattedValue.display}
                  </p>
                  {metric.change && (
                    <div className="flex items-center space-x-1">
                      {metric.changeType === "positive" ? (
                        <TrendingUp className="h-3 w-3 text-green-500" />
                      ) : metric.changeType === "negative" ? (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                      ) : null}
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          metric.changeType === "positive"
                            ? "text-green-600 border-green-200 bg-green-50"
                            : metric.changeType === "negative"
                              ? "text-red-600 border-red-200 bg-red-50"
                              : "text-gray-600"
                        }`}
                      >
                        {metric.change}
                      </Badge>
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-full ${metric.bgColor}`}>
                  <Icon className={`h-6 w-6 ${metric.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
