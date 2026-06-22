import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  BarChart3,
  Download,
  Send,
  FileText,
  Calendar,
  User,
  TrendingUp,
  DollarSign,
  CheckCircle,
  AlertCircle,
  PieChart,
  Activity,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "../contexts/LanguageContext";

interface Report {
  id: string;
  title: string;
  type: "financial" | "case_summary" | "performance" | "compliance" | "custom";
  dateRange: { from: string; to: string };
  generatedAt: string;
  generatedBy: string;
  format: "pdf" | "excel" | "csv";
}

interface ReportMetric {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
}

interface ReportDetailsProps {
  report: Report;
  onBack: () => void;
}

const ReportDetails: React.FC<ReportDetailsProps> = ({ report, onBack }) => {
  const { t } = useLanguage();
  const [activeView, setActiveView] = useState<"summary" | "data" | "charts">(
    "summary",
  );
  const [isDownloading, setIsDownloading] = useState(false);

  const getTypeColor = (type: Report["type"]) => {
    switch (type) {
      case "financial":
        return "bg-green-100 text-green-800";
      case "case_summary":
        return "bg-blue-100 text-blue-800";
      case "performance":
        return "bg-purple-100 text-purple-800";
      case "compliance":
        return "bg-orange-100 text-orange-800";
      case "custom":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getFormatIcon = (format: Report["format"]) => {
    switch (format) {
      case "pdf":
        return <FileText className="h-4 w-4" />;
      case "excel":
        return <BarChart3 className="h-4 w-4" />;
      case "csv":
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  // Mock data based on report type
  const getReportMetrics = (): ReportMetric[] => {
    switch (report.type) {
      case "financial":
        return [
          {
            label: "Total Revenue",
            value: "$125,450",
            change: "+12.5%",
            trend: "up",
          },
          {
            label: "Total Expenses",
            value: "$45,230",
            change: "-5.2%",
            trend: "down",
          },
          {
            label: "Net Profit",
            value: "$80,220",
            change: "+18.3%",
            trend: "up",
          },
          {
            label: "Outstanding Invoices",
            value: "$23,500",
            change: "-8.1%",
            trend: "down",
          },
        ];
      case "case_summary":
        return [
          { label: "Total Cases", value: 156, change: "+8", trend: "up" },
          { label: "Active Cases", value: 89, change: "+5", trend: "up" },
          { label: "Closed Cases", value: 67, change: "+3", trend: "up" },
          { label: "Success Rate", value: "78%", change: "+2%", trend: "up" },
        ];
      case "performance":
        return [
          { label: "Cases Resolved", value: 45, change: "+12", trend: "up" },
          {
            label: "Avg Resolution Time",
            value: "32 days",
            change: "-5 days",
            trend: "down",
          },
          {
            label: "Client Satisfaction",
            value: "92%",
            change: "+3%",
            trend: "up",
          },
          {
            label: "Team Efficiency",
            value: "85%",
            change: "+7%",
            trend: "up",
          },
        ];
      case "compliance":
        return [
          {
            label: "Compliance Score",
            value: "94%",
            change: "+2%",
            trend: "up",
          },
          { label: "Deadlines Met", value: "98%", change: "+1%", trend: "up" },
          { label: "Documents Filed", value: 234, change: "+18", trend: "up" },
          { label: "Audit Issues", value: 2, change: "-3", trend: "down" },
        ];
      default:
        return [];
    }
  };

  const metrics = getReportMetrics();

  // Download handlers for different formats
  const downloadAsCSV = () => {
    
    setIsDownloading(true);

    try {
      // Create CSV content
      let csvContent = `Report: ${report.title}\n`;
      csvContent += `Type: ${report.type}\n`;
      csvContent += `Date Range: ${new Date(report.dateRange.from).toLocaleDateString()} - ${new Date(report.dateRange.to).toLocaleDateString()}\n`;
      csvContent += `Generated: ${new Date(report.generatedAt).toLocaleString()}\n`;
      csvContent += `Generated By: ${report.generatedBy}\n\n`;

      // Add metrics
      csvContent += `Metric,Value,Change,Trend\n`;
      metrics.forEach((metric) => {
        csvContent += `"${metric.label}","${metric.value}","${metric.change || "N/A"}","${metric.trend || "N/A"}"\n`;
      });

      // Create blob and download
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `${report.title.replace(/\s+/g, "_")}_${report.id}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => setIsDownloading(false), 500);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      setIsDownloading(false);
    }
  };

  const downloadAsExcel = () => {
    
    setIsDownloading(true);

    try {
      // Create HTML table for Excel
      let htmlContent = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
          <meta charset="utf-8">
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #4CAF50; color: white; font-weight: bold; }
            .header { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
            .info { margin-bottom: 5px; }
          </style>
        </head>
        <body>
          <div class="header">${report.title}</div>
          <div class="info"><strong>Type:</strong> ${report.type.replace("_", " ").toUpperCase()}</div>
          <div class="info"><strong>Date Range:</strong> ${new Date(report.dateRange.from).toLocaleDateString()} - ${new Date(report.dateRange.to).toLocaleDateString()}</div>
          <div class="info"><strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleString()}</div>
          <div class="info"><strong>Generated By:</strong> ${report.generatedBy}</div>
          <br>
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Value</th>
                <th>Change</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
      `;

      metrics.forEach((metric) => {
        htmlContent += `
          <tr>
            <td>${metric.label}</td>
            <td>${metric.value}</td>
            <td>${metric.change || "N/A"}</td>
            <td>${metric.trend || "N/A"}</td>
          </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>
        </body>
        </html>
      `;

      // Create blob and download
      const blob = new Blob([htmlContent], {
        type: "application/vnd.ms-excel",
      });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `${report.title.replace(/\s+/g, "_")}_${report.id}.xls`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => setIsDownloading(false), 500);
    } catch (error) {
      console.error("Error downloading Excel:", error);
      setIsDownloading(false);
    }
  };

  const downloadAsPDF = () => {
    
    setIsDownloading(true);

    try {
      // Create HTML content for PDF
      let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .title { font-size: 24px; font-weight: bold; color: #333; margin-bottom: 10px; }
            .info-section { margin-bottom: 20px; padding: 15px; background-color: #f5f5f5; border-radius: 5px; }
            .info-row { margin-bottom: 8px; }
            .label { font-weight: bold; color: #555; }
            .metrics-section { margin-top: 30px; }
            .metric-card { border: 1px solid #ddd; padding: 15px; margin-bottom: 15px; border-radius: 5px; }
            .metric-label { font-size: 14px; color: #666; margin-bottom: 5px; }
            .metric-value { font-size: 28px; font-weight: bold; color: #333; }
            .metric-change { font-size: 14px; margin-top: 5px; }
            .trend-up { color: #22c55e; }
            .trend-down { color: #ef4444; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #4CAF50; color: white; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">${report.title}</div>
          </div>
          
          <div class="info-section">
            <div class="info-row"><span class="label">Report Type:</span> ${report.type.replace("_", " ").toUpperCase()}</div>
            <div class="info-row"><span class="label">Report ID:</span> ${report.id}</div>
            <div class="info-row"><span class="label">Date Range:</span> ${new Date(report.dateRange.from).toLocaleDateString()} - ${new Date(report.dateRange.to).toLocaleDateString()}</div>
            <div class="info-row"><span class="label">Generated:</span> ${new Date(report.generatedAt).toLocaleString()}</div>
            <div class="info-row"><span class="label">Generated By:</span> ${report.generatedBy}</div>
          </div>
          
          <div class="metrics-section">
            <h2>Key Metrics</h2>
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Value</th>
                  <th>Change</th>
                  <th>Trend</th>
                </tr>
              </thead>
              <tbody>
      `;

      metrics.forEach((metric) => {
        const trendClass =
          metric.trend === "up"
            ? "trend-up"
            : metric.trend === "down"
              ? "trend-down"
              : "";
        htmlContent += `
          <tr>
            <td>${metric.label}</td>
            <td><strong>${metric.value}</strong></td>
            <td class="${trendClass}">${metric.change || "N/A"}</td>
            <td>${metric.trend ? metric.trend.toUpperCase() : "N/A"}</td>
          </tr>
        `;
      });

      htmlContent += `
              </tbody>
            </table>
          </div>
          
          <div class="footer">
            <p>This report was generated on ${new Date().toLocaleString()}</p>
            <p>Legal Management System - Professional Edition</p>
          </div>
        </body>
        </html>
      `;

      // Create blob and download as HTML (which can be opened and printed as PDF)
      const blob = new Blob([htmlContent], { type: "text/html" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `${report.title.replace(/\s+/g, "_")}_${report.id}.html`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => setIsDownloading(false), 500);
    } catch (error) {
      console.error("Error downloading PDF:", error);
      setIsDownloading(false);
    }
  };

  const handleDownload = () => {
    switch (report.format) {
      case "csv":
        downloadAsCSV();
        break;
      case "excel":
        downloadAsExcel();
        break;
      case "pdf":
        downloadAsPDF();
        break;
      default:
        downloadAsCSV();
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_reports")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{report.title}</h1>
            <p className="text-gray-500">{t("label.report_details")}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={isDownloading}>
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                {isDownloading ? "Downloading..." : "Download"}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("label.download_format")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={downloadAsCSV}>
                <FileText className="h-4 w-4 mr-2" />
                {t("label.download_as_csv")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={downloadAsExcel}>
                <BarChart3 className="h-4 w-4 mr-2" />
                {t("label.download_as_excel")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={downloadAsPDF}>
                <FileText className="h-4 w-4 mr-2" />
                {t("label.download_as_pdf_html")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline">
            <Send className="h-4 w-4 mr-2" />
            {t("button.email_report")}
          </Button>
          <Button onClick={() => window.print()}>
            <FileText className="h-4 w-4 mr-2" />
            {t("button.print")}
          </Button>
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.report_type")}</p>
                <Badge className={getTypeColor(report.type)}>
                  {report.type.replace("_", " ").toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">{t("button.date_range")}</p>
                <p className="text-xs font-semibold">
                  {new Date(report.dateRange.from).toLocaleDateString()} -{" "}
                  {new Date(report.dateRange.to).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.generated_by")}</p>
                <p className="text-sm font-semibold">{report.generatedBy}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              {getFormatIcon(report.format)}
              <div>
                <p className="text-sm text-gray-500">{t("label.format")}</p>
                <Badge variant="outline">{report.format.toUpperCase()}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList>
          <TabsTrigger value="summary">{t("label.summary")}</TabsTrigger>
          <TabsTrigger value="metrics">{t("label.key_metrics")}</TabsTrigger>
          <TabsTrigger value="details">{t("label.detailed_data")}</TabsTrigger>
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.report_summary")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.report_title")}</Label>
                  <p className="text-sm font-medium mt-1">{report.title}</p>
                </div>
                <div>
                  <Label>{t("label.report_id")}</Label>
                  <p className="text-sm font-medium mt-1">{report.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.generated_on")}</Label>
                  <p className="text-sm font-medium mt-1">
                    {new Date(report.generatedAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label>{t("label.report_period")}</Label>
                  <p className="text-sm font-medium mt-1">
                    {new Date(report.dateRange.from).toLocaleDateString()} {t("label.to_2uz")}{" "}
                    {new Date(report.dateRange.to).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div>
                <Label>{t("label.description")}</Label>
                <p className="text-sm text-gray-700 mt-1">
                  {t("label.this")} {report.type.replace("_", " ")} {t("label.report_provides_comprehensive_insights_and_analysis_for_the")}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("label.quick_insights")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {metrics.slice(0, 4).map((metric, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">
                        {metric.label}
                      </span>
                      {metric.trend && (
                        <TrendingUp
                          className={`h-4 w-4 ${
                            metric.trend === "up"
                              ? "text-green-600"
                              : metric.trend === "down"
                                ? "text-red-600"
                                : "text-gray-600"
                          }`}
                        />
                      )}
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="text-2xl font-bold">{metric.value}</span>
                      {metric.change && (
                        <span
                          className={`text-sm font-medium ${
                            metric.trend === "up"
                              ? "text-green-600"
                              : metric.trend === "down"
                                ? "text-red-600"
                                : "text-gray-600"
                          }`}
                        >
                          {metric.change}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.key_performance_metrics")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.map((metric, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className={`h-12 w-12 rounded-full flex items-center justify-center ${
                          metric.trend === "up"
                            ? "bg-green-100"
                            : metric.trend === "down"
                              ? "bg-red-100"
                              : "bg-gray-100"
                        }`}
                      >
                        {metric.trend === "up" ? (
                          <TrendingUp className="h-6 w-6 text-green-600" />
                        ) : metric.trend === "down" ? (
                          <TrendingUp className="h-6 w-6 text-red-600 transform rotate-180" />
                        ) : (
                          <Activity className="h-6 w-6 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{metric.label}</p>
                        <p className="text-sm text-gray-500">{t("label.current_period")}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{metric.value}</p>
                      {metric.change && (
                        <p
                          className={`text-sm font-medium ${
                            metric.trend === "up"
                              ? "text-green-600"
                              : metric.trend === "down"
                                ? "text-red-600"
                                : "text-gray-600"
                          }`}
                        >
                          {metric.change}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.detailed_report_data")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-6 bg-blue-50 rounded-lg text-center">
                  <PieChart className="h-16 w-16 mx-auto mb-4 text-blue-600" />
                  <h3 className="text-lg font-semibold mb-2">
                    {t("label.detailed_data_view")}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {t("label.the_complete_detailed_data_for_this_report_is_available_in_t")}
                  </p>
                  <Button onClick={handleDownload} disabled={isDownloading}>
                    {isDownloading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    {isDownloading ? "Downloading..." : "Download Full Report"}
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                      <p className="text-2xl font-bold">156</p>
                      <p className="text-sm text-gray-600">{t("message.total_records")}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <BarChart3 className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                      <p className="text-2xl font-bold">12</p>
                      <p className="text-sm text-gray-600">{t("label.data_points")}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                      <p className="text-2xl font-bold">3</p>
                      <p className="text-sm text-gray-600">{t("label.alerts")}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportDetails;
