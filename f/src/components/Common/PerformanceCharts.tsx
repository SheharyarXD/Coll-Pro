import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useLanguage } from "../../contexts/LanguageContext";

// Chart colors
const CHART_COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

// Sample data - in real app this would come from props or context
const collectionData = [
  { name: "Dush", collected: 4000, target: 5000 },
  { name: "Sesh", collected: 3000, target: 4500 },
  { name: "Chor", collected: 2000, target: 3000 },
  { name: "Pay", collected: 2780, target: 4000 },
  { name: "Jum", collected: 1890, target: 3500 },
  { name: "Shan", collected: 2390, target: 3000 },
  { name: "Yak", collected: 3490, target: 4500 },
];

const statusData = [
  { name: "Faol", value: 400, color: "#0088FE" },
  { name: "Kutilmoqda", value: 300, color: "#00C49F" },
  { name: "Hal qilingan", value: 200, color: "#FFBB28" },
  { name: "Yuridik", value: 100, color: "#FF8042" },
];

const trendData = [
  { name: "Yan", amount: 4000 },
  { name: "Fev", amount: 3000 },
  { name: "Mar", amount: 5000 },
  { name: "Apr", amount: 4500 },
  { name: "May", amount: 6000 },
  { name: "Iyun", amount: 5500 },
];

/**
 * Performance charts component
 *
 * Displays various charts for performance analysis
 */
export const PerformanceCharts: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Collection Performance Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChartIcon className="h-5 w-5 text-blue-600" />
            <span>{t("label.haftalik_yig_ish_samaradorligi")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={collectionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="collected" fill="#0088FE" name="Yig'ilgan" />
              <Bar dataKey="target" fill="#00C49F" name="Maqsad" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Case Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <PieChartIcon className="h-5 w-5 text-green-600" />
            <span>{t("label.ishlar_holati_taqsimoti")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChartIcon className="h-5 w-5 text-purple-600" />
            <span>{t("label.oylik_yig_ish_tendensiyasi")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#8884d8"
                strokeWidth={2}
                name="Yig'ilgan miqdor"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
