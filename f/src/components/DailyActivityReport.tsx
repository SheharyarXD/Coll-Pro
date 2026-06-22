import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import { Activity, BarChart3, Download, Target, Users } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { ReportNavigation } from "./ReportNavigation";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface DailyActivityData {
  date: string;
  collectorName: string;
  callsMade: number;
  smsSent: number;
  fieldVisits: number;
  notesAdded: number;
  newPTPs: number;
}
interface DailyActivityFilter {
  date: string;
  collectorId: string;
}

export const DailyActivityReport: React.FC = () => {
  const { t } = useLanguage();
  const { agents: collectors } = useApp();
  const [data, setData] = useState<DailyActivityData[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DailyActivityFilter>({
    date: new Date().toISOString().split('T')[0],
    collectorId: 'all',
  });
  const handleFilterChange = (key: keyof DailyActivityFilter, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value
    }));
  };
  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    
    try {
      // Simulate API call
      // await new Promise((resolve) => setTimeout(resolve, 1000));
      // setData([
      //   {
      //     date: "2023-10-26",
      //     collectorName: "John Doe",
      //     callsMade: 50,
      //     smsSent: 30,
      //     fieldVisits: 3,
      //     notesAdded: 15,
      //     newPTPs: 5,
      //   },
      //   {
      //     date: "2023-10-26",
      //     collectorName: "Jane Smith",
      //     callsMade: 45,
      //     smsSent: 25,
      //     fieldVisits: 2,
      //     notesAdded: 12,
      //     newPTPs: 4,
      //   },
      //   {
      //     date: "2023-10-25",
      //     collectorName: "Peter Jones",
      //     callsMade: 60,
      //     smsSent: 40,
      //     fieldVisits: 4,
      //     notesAdded: 20,
      //     newPTPs: 7,
      //   },
      // ]);
      const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.REPORTS}/daily-activity`,filters);
      if(response.success){
        setData(response.data);
      }
    } catch (err) {
      setError(t("message.failed_to_fetch_daily_activity_report"));
    } finally {
      setLoading(false);
    }
  };
  const relatedReports = [
    {
      path: "/collector-performance",
      title: "Collector Performance",
      icon: BarChart3,
    },
    { path: "/team-performance", title: "Team Performance", icon: Users },
    { path: "/call-center-metrics", title: "Call Center", icon: Activity },
    { path: "/goal-tracking", title: "Goal Tracking", icon: Target },
  ];
const handleExport = () => {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  // Prepare report with only required columns
  const reportData = data.map((row, idx) => ({
    ID: idx + 1,
    "Date": row.date,
    "Collector Name": row.collectorName,
    "Calls Made": row.callsMade,
    "SMS Sent": row.smsSent,
    "Field Visits": row.fieldVisits,
    "Notes Added": row.notesAdded,
    "New PTPs": row.newPTPs
  }));

  const headers = Object.keys(reportData[0]);

  const csvRows: string[] = [];
  csvRows.push(headers.join(",")); // add headers

  reportData.forEach(row => {
    const rowData = headers.map(header => {
      const val = (row as any)[header];
      if (val === null || val === undefined) return "";
      if (val instanceof Date) return val.toISOString().split("T")[0];
      if (typeof val === "object") return JSON.stringify(val).replace(/"/g, '""');
      if (typeof val === "string") return val.replace(/"/g, '""');
      return String(val);
    });
    csvRows.push(rowData.join(","));
  });

  const csvData = csvRows.join("\n");
  const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `daily_activity_report_${filters.date}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

  return (
    <div className="space-y-6">
      <ReportNavigation
        currentReport="/daily-activity"
        relatedReports={relatedReports}
      />

      <Card>
        <CardHeader>
          <CardTitle>{t("label.daily_activity_report_title")}</CardTitle>
          <CardDescription>
            {t("label.daily_activity_report_description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">
                {t("label.collector")}
              </label>
              <Select value={filters.collectorId} onValueChange={(value) => handleFilterChange('collectorId', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("label.all_collectors")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_collectors")}</SelectItem>
                  { collectors?.map(collector => (
                      <SelectItem value={collector.id}>{collector.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">
                {t("button.label_date")}
              </label>
              <Input type="date" className="w-full" value={filters.date} onChange={(e) => handleFilterChange('date', e.target.value)} />
            </div>
            <Button className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md" onClick={fetchData}>
              {t("button.hard_collection_actions_generate_report")}
            </Button>
              <Button
                              onClick={handleExport}
                              className="flex items-center mt-6 gap-2"
                            >
                              <Download className="h-4 w-4" />
                              Export
                            </Button>
          </div>

          {loading && <p>{t("label.loading_daily_activity_report")}</p>}
          {error && <p className="text-red-500">{error}</p>}
          {data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("button.label_date")}</TableHead>
                  <TableHead>{t("label.collector_name")}</TableHead>
                  <TableHead>{t("label.calls_made")}</TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t("label.sms_sent")}
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t("label.daily_activity_report_field_visits")}
                  </TableHead>
                  <TableHead>{t("label.field_visits")}</TableHead>
                  <TableHead>{t("label.new_ptps")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((activity, index) => (
                  <TableRow key={index}>
                    <TableCell>{activity.date}</TableCell>
                    <TableCell>{activity.collectorName}</TableCell>
                    <TableCell>{activity.callsMade}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {activity.smsSent}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {activity.fieldVisits}
                    </TableCell>
                    <TableCell>{activity.notesAdded}</TableCell>
                    <TableCell>{activity.newPTPs}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
