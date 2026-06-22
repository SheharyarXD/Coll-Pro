import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Sector,
  ComposedChart,
  Area,
  AreaChart,
} from "recharts";

// ⚡ PERFORMANCE: Detect reduced motion preference
const prefersReducedMotion = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};
import {
  TrendingUp,
  Download,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  ArrowLeft,
  FileJson,
  File,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import type { ApiResponse } from "@/types/api";

interface CreditMetrics {
  year: string;
  amount: number;
}

interface RegionData {
  name: string;
  value: number;
  percentage: string;
}

interface AgeGroupData {
  range: string;
  count: number;
  percentage: number;
}

interface CategoryData {
  name: string;
  amount: number;
}

// Professional color scheme matching the application
const PROFESSIONAL_COLORS = {
  primary: "#3B82F6",
  secondary: "#8B5CF6",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#0EA5E9",
  accent1: "#EC4899",
  accent2: "#06B6D4",
  accent3: "#6366F1",
  accent4: "#84CC16",
};

const CHART_COLORS = [
  PROFESSIONAL_COLORS.primary,
  PROFESSIONAL_COLORS.secondary,
  PROFESSIONAL_COLORS.accent1,
  PROFESSIONAL_COLORS.success,
  PROFESSIONAL_COLORS.warning,
];

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg p-3 shadow-lg"
      >
        <p className="text-slate-100 font-semibold">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}:{" "}
            {typeof entry.value === "number"
              ? entry.value.toFixed(2)
              : entry.value}
          </p>
        ))}
      </motion.div>
    );
  }
  return null;
};

export const CreditAnalyticsDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [activeIndexPie, setActiveIndexPie] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic data states
  const [creditTrendData, setCreditTrendData] = useState<CreditMetrics[]>([]);
  const [yoyComparisonData, setYoyComparisonData] = useState<any[]>([]);
  const [ageGroupDistribution, setAgeGroupDistribution] = useState<
    AgeGroupData[]
  >([]);
  const [creditPurposeData, setCreditPurposeData] = useState<any[]>([]);
  const [genderDistribution, setGenderDistribution] = useState<any[]>([]);
  const [bankDistributionData, setBankDistributionData] = useState<
    CategoryData[]
  >([]);
  const [regionData, setRegionData] = useState<RegionData[]>([]);
  const [keyMetrics, setKeyMetrics] = useState({
    totalCreditVolume: "0",
    activeBorrowers: "0",
    avgLoanSize: "0",
    growthRate: "0",
  });

  // Fetch credit analytics data
  const fetchCreditAnalytics = async () => {
    
    try {
      setIsLoading(true);
      setError(null);
      const response: ApiResponse = await apiClient.get(
        API_ENDPOINTS.REPORTS_CREDIT_ANALYTICS
      );

      if (response.success && response.data) {
        let data = response.data;

        // Handle nested data structure - backend returns { success: true, data: {...} }
        // apiClient wraps it, so response.data = { success: true, data: {...} }
        // Try to find creditTrendData in the right place
        if (data && typeof data === "object") {
          // Case 1: If creditTrendData is directly in response.data (apiClient unwrapped it)
          if ("creditTrendData" in data) {
            // Use response.data directly
            data = data;
          }
          // Case 2: If response.data has a nested 'data' property with creditTrendData
          else if (
            "data" in data &&
            typeof data.data === "object" &&
            "creditTrendData" in data.data
          ) {
            data = data.data; // Use nested data
          }
        }

        console.log("[Credit Analytics] Full API Response:", response);
        console.log(
          "[Credit Analytics] Response.data type:",
          typeof response.data
        );
        console.log(
          "[Credit Analytics] Response.data keys:",
          response.data ? Object.keys(response.data) : "null"
        );
        console.log("[Credit Analytics] Processed Data:", data);
        console.log(
          "[Credit Analytics] Credit Trend Data:",
          data?.creditTrendData
        );
        console.log(
          "[Credit Analytics] Credit Trend Data length:",
          data?.creditTrendData?.length
        );
        console.log("[Credit Analytics] Key Metrics:", data?.keyMetrics);

        // Validate that we have the data
        if (!data || !("creditTrendData" in data)) {
          console.error(
            "[Credit Analytics] ERROR: Could not find creditTrendData in response!"
          );
          console.error(
            "[Credit Analytics] Available keys in data:",
            data ? Object.keys(data) : "data is null"
          );
        }

        // Set all the data from API response
        setCreditTrendData(data.creditTrendData || []);
        setYoyComparisonData(data.yoyComparisonData || []);
        setAgeGroupDistribution(data.ageGroupDistribution || []);

        // Add colors to credit purpose data
        const purposeData = (data.creditPurposeData || []).map(
          (item: any, index: number) => ({
            ...item,
            color:
              index === 0
                ? PROFESSIONAL_COLORS.accent1
                : PROFESSIONAL_COLORS.info,
          })
        );
        setCreditPurposeData(purposeData);

        // Add colors to gender distribution
        const genderData = (data.genderDistribution || []).map(
          (item: any, index: number) => ({
            ...item,
            color:
              index === 0
                ? PROFESSIONAL_COLORS.accent1
                : PROFESSIONAL_COLORS.secondary,
          })
        );
        setGenderDistribution(genderData);

        setBankDistributionData(data.bankDistributionData || []);
        setRegionData(data.regionData || []);

        // Format key metrics
        if (data.keyMetrics) {
          // Format numbers with thousand separators
          const formatNumber = (num: number) => {
            if (num >= 1000000) {
              return (num / 1000000).toFixed(1) + "M";
            } else if (num >= 1000) {
              return (num / 1000).toFixed(1) + "K";
            }
            return num.toLocaleString();
          };

          // Fix growth rate formatting to handle negative values
          const growthRateValue = data.keyMetrics.growthRate || 0;
          const formattedGrowthRate =
            growthRateValue >= 0
              ? `+${growthRateValue.toFixed(0)}%`
              : `${growthRateValue.toFixed(0)}%`;

          setKeyMetrics({
            totalCreditVolume: formatNumber(
              data.keyMetrics.totalCreditVolume || 0
            ),
            activeBorrowers: (
              data.keyMetrics.activeBorrowers || 0
            ).toLocaleString(),
            avgLoanSize: formatNumber(data.keyMetrics.avgLoanSize || 0),
            growthRate: formattedGrowthRate,
          });

          console.log("[Credit Analytics] Formatted Key Metrics:", {
            totalCreditVolume: formatNumber(
              data.keyMetrics.totalCreditVolume || 0
            ),
            activeBorrowers: (
              data.keyMetrics.activeBorrowers || 0
            ).toLocaleString(),
            avgLoanSize: formatNumber(data.keyMetrics.avgLoanSize || 0),
            growthRate: formattedGrowthRate,
          });
        }
      } else {
        setError(t("message.failed_to_fetch_credit_analytics_data"));
        toast({
          title: t("message.error"),
          description:
            t("message.failed_to_load_credit_analytics_data_please_try_again"),
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error fetching credit analytics:", err);
      setError(t("message.an_error_occurred_while_fetching_data"));
      toast({
        title: t("message.error"),
        description: t("message.an_error_occurred_while_loading_credit_analytics_data"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchCreditAnalytics();
  }, []);

  // Close export menu on outside click
  useEffect(() => {
    
    const handleClickOutside = (event: MouseEvent) => {
      
      if (showExportOptions) {
        const target = event.target as HTMLElement;
        if (!target.closest(".export-menu-container")) {
          setShowExportOptions(false);
        }
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [showExportOptions]);

  // Handler functions
  const handleRefresh = async () => {
    
    await fetchCreditAnalytics();
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.credit_analytics_data_updated_successfully"),
    });
  };

  const handleExportPDF = async () => {
    
    if (!dashboardRef.current) return;

    setIsExporting(true);
    toast({
      title: t("message.export_started"),
      description: t("message.generating_pdf_with_all_charts_and_data"),
    });

    try {
      // Wait a moment for any animations to settle
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Capture the entire dashboard content
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#0f172a",
        imageTimeout: 0,
        allowTaint: true,
      });

      // Create PDF with A4 dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeightPdf = pdf.internal.pageSize.getHeight();

      const imgData = canvas.toDataURL("image/png");

      // Add pages as needed
      while (heightLeft >= 0) {
        const height = heightLeft > pageHeightPdf ? pageHeightPdf : heightLeft;
        pdf.addImage(imgData, "PNG", 0, position, pageWidth, height);
        heightLeft -= pageHeightPdf;
        position -= pageHeightPdf;

        if (heightLeft > 0) {
          pdf.addPage();
        }
      }

      // Save the PDF
      const timestamp = new Date().toISOString().split("T")[0];
      pdf.save(`Credit-Analytics-Dashboard-${timestamp}.pdf`);

      setIsExporting(false);
      setShowExportOptions(false);
      toast({
        title: t("message.export_complete"),
        description: t("message.pdf_exported_successfully_with_all_charts_and_data"),
      });
    } catch (error) {
      console.error("PDF export error:", error);
      setIsExporting(false);
      toast({
        title: t("message.export_failed"),
        description: t("message.failed_to_export_pdf_please_try_again"),
        variant: "destructive",
      });
    }
  };

  const handleExportExcel = async () => {
    
    try {
      // Prepare data for Excel with multiple sheets
      const workbook = XLSX.utils.book_new();

      // Sheet 1: Credit Growth Trend
      const trendData = creditTrendData.map((item) => ({
        "Quarter/Year": item.year,
        "Amount (Trillion Sum)": item.amount,
      }));
      const trendSheet = XLSX.utils.json_to_sheet(trendData);
      XLSX.utils.book_append_sheet(workbook, trendSheet, "Credit Growth Trend");

      // Sheet 2: Year-over-Year Comparison
      const yoyData = yoyComparisonData.map((item) => ({
        Year: item.year,
        "2017-2020 Volume": item.value2017_2020,
        "Q3 2021 Volume": item.value2021,
      }));
      const yoySheet = XLSX.utils.json_to_sheet(yoyData);
      XLSX.utils.book_append_sheet(workbook, yoySheet, "YoY Comparison");

      // Sheet 3: Age Group Distribution
      const ageData = ageGroupDistribution.map((item) => ({
        "Age Range": item.range,
        Count: item.count,
        Percentage: item.percentage,
      }));
      const ageSheet = XLSX.utils.json_to_sheet(ageData);
      XLSX.utils.book_append_sheet(workbook, ageSheet, "Age Distribution");

      // Sheet 4: Regional Distribution
      const regionSheetData = regionData.map((item) => ({
        Region: item.name,
        Value: item.value,
        Percentage: item.percentage,
      }));
      const regionSheet = XLSX.utils.json_to_sheet(regionSheetData);
      XLSX.utils.book_append_sheet(workbook, regionSheet, "Regional Distribution");

      // Sheet 5: Bank Distribution
      const bankSheetData = bankDistributionData.map((item) => ({
        "Bank Name": item.name,
        Amount: item.amount,
      }));
      const bankSheet = XLSX.utils.json_to_sheet(bankSheetData);
      XLSX.utils.book_append_sheet(workbook, bankSheet, "Bank Distribution");

      // Sheet 6: Key Metrics
      const metricsData = [
        { Metric: "Total Credit Volume", Value: keyMetrics.totalCreditVolume },
        { Metric: "Active Borrowers", Value: keyMetrics.activeBorrowers },
        { Metric: "Average Loan Size", Value: keyMetrics.avgLoanSize },
        { Metric: "Growth Rate", Value: keyMetrics.growthRate },
      ];
      const metricsSheet = XLSX.utils.json_to_sheet(metricsData);
      XLSX.utils.book_append_sheet(workbook, metricsSheet, "Key Metrics");

      // Generate Excel file and download
      const timestamp = new Date().toISOString().split("T")[0];
      XLSX.writeFile(workbook, `Credit-Analytics-${timestamp}.xlsx`);
    } catch (error) {
      console.error("Excel export error:", error);
      throw error;
    }
  };

  const handleExport = async (format: "csv" | "excel" | "pdf") => {
    
    if (format === "pdf") {
      await handleExportPDF();
      return;
    }

    setIsExporting(true);
    toast({
      title: t("message.export_started"),
      description: `Generating ${format.toUpperCase()} report...`,
    });

    try {
      if (format === "excel") {
        // Generate Excel file
        await handleExportExcel();
      } else {
        // Generate CSV file
        const csvData = generateCreditAnalyticsCSV();

        // Create blob and download
        const bom = "\uFEFF"; // UTF-8 BOM for Excel compatibility
        const blob = new Blob([bom + csvData], {
          type: "text/csv;charset=utf-8;",
        });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);

        link.setAttribute("href", url);
        const timestamp = new Date().toISOString().split("T")[0];
        link.setAttribute("download", `Credit-Analytics-${timestamp}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);

        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      setIsExporting(false);
      setShowExportOptions(false);
      toast({
        title: t("message.export_complete"),
        description: `Report exported successfully as ${format.toUpperCase()}`,
      });
    } catch (error) {
      console.error("Export error:", error);
      setIsExporting(false);
      toast({
        title: t("message.export_failed"),
        description: `Failed to export as ${format.toUpperCase()}. Please try again.`,
        variant: "destructive",
      });
    }
  };

  const generateCreditAnalyticsCSV = (): string => {
    const rows: string[] = [];
    const timestamp = new Date().toLocaleString();

    // Header
    rows.push("Credit Analytics Dashboard Export");
    rows.push(`Generated on: ${timestamp}`);
    rows.push("");

    // Credit Trend Data
    rows.push("CREDIT GROWTH TREND (2017-2025)");
    rows.push("Quarter,Amount (Trillion Sum)");
    creditTrendData.forEach((item) => {
      rows.push(`${item.year},${item.amount}`);
    });
    rows.push("");

    // Year-over-Year Comparison
    rows.push("YEAR-OVER-YEAR COMPARISON");
    rows.push("Year,2017-2020 Volume,Q3 2021 Volume");
    yoyComparisonData.forEach((item) => {
      rows.push(`${item.year},${item.value2017_2020},${item.value2021}`);
    });
    rows.push("");

    // Age Group Distribution
    rows.push("BORROWERS BY AGE GROUP (Q3 2021)");
    rows.push("Age Range,Count,Percentage");
    ageGroupDistribution.forEach((item) => {
      rows.push(`${item.range},${item.count},${item.percentage}%`);
    });
    rows.push("");

    // Regional Distribution
    rows.push("CREDIT DISTRIBUTION BY REGION");
    rows.push("Region,Value,Percentage");
    regionData.forEach((item) => {
      rows.push(`${item.name},${item.value},${item.percentage}%`);
    });
    rows.push("");

    // Bank Distribution
    rows.push("CREDIT DISTRIBUTION BY BANK");
    rows.push("Bank Name,Amount");
    bankDistributionData.forEach((item) => {
      rows.push(`${item.name},${item.amount}`);
    });
    rows.push("");

    // Key Metrics
    rows.push("KEY METRICS SUMMARY");
    rows.push("Metric,Value");
    rows.push("Total Credit Volume,27.5 трлн");
    rows.push("Active Borrowers,12,126");
    rows.push("Average Loan Size,2.2 млн");
    rows.push("Growth Rate,+234%");

    return rows.join("\n");
  };

  const onPieEnter = (_: any, index: number) => {
    setActiveIndexPie(index);
  };

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } =
      props;
    return (
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    );
  };

  // ⚡ PERFORMANCE: Optimized animation variants
  // Using transform and opacity only (GPU-accelerated)
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: prefersReducedMotion() ? 0 : 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion() ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion()
        ? { duration: 0 }
        : {
            type: "spring",
            stiffness: 100,
            damping: 15,
          },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: prefersReducedMotion()
        ? { duration: 0 }
        : {
            type: "spring",
            stiffness: 100,
            damping: 12,
          },
    },
    // ⚡ Only animate on hover, not continuous
    hover: prefersReducedMotion()
      ? {}
      : {
          scale: 1.02,
          transition: { duration: 0.2, type: "tween" },
        },
  };

  const MetricCard = ({ title, value, subtitle, trend, trendValue }: any) => (
    <motion.div
      variants={cardVariants}
      whileHover={prefersReducedMotion() ? undefined : "hover"}
      style={{ willChange: "transform" }}
    >
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 hover:border-slate-600 transition-colors shadow-xl overflow-hidden group relative">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all duration-500" />

        <CardContent className="p-6 relative z-10">
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">
              {title}
            </p>
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-3xl font-bold text-slate-100">{value}</div>
              {trend && (
                // ⚡ PERFORMANCE: Removed continuous animation, added hover-triggered
                <motion.div
                  whileHover={prefersReducedMotion() ? undefined : { y: -4 }}
                  transition={{ type: "tween", duration: 0.2 }}
                  className={`flex items-center gap-1 ${
                    trend === "up" ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {trend === "up" ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  <span className="text-sm font-semibold">{trendValue}</span>
                </motion.div>
              )}
            </div>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <motion.div
      ref={dashboardRef}
      className="w-full bg-slate-950 min-h-screen p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <motion.div
          variants={itemVariants}
          className="flex justify-between items-center mb-8"
        >
          <div className="space-y-2">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: prefersReducedMotion() ? 0 : 0.2 }}
              className="text-4xl font-bold text-slate-100 flex items-center gap-3"
            >
              {/* ⚡ PERFORMANCE: Removed continuous rotation, added hover-triggered animation */}
              <motion.div
                whileHover={
                  prefersReducedMotion() ? undefined : { rotate: 180 }
                }
                transition={{ duration: 0.4 }}
                style={{ willChange: "transform" }}
              >
                <Activity className="w-10 h-10 text-blue-500" />
              </motion.div>
              {t("message.credit_analytics_dashboard")}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-slate-400"
            >
              {t("label.comprehensive_credit_portfolio_and_market_analysis")}
            </motion.p>
          </div>
          <motion.div
            className="flex gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(-1)}
                className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("button.back")}
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative export-menu-container z-[100]"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExportOptions(!showExportOptions)}
                disabled={isExporting}
                className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100 relative z-[100]"
              >
                <Download className="w-4 h-4 mr-2" />
                {t("button.export")}
              </Button>
              {showExportOptions && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl overflow-hidden export-menu-container"
                  style={{ zIndex: 99999 }}
                >
                  <button
                    onClick={() => handleExport("csv")}
                    disabled={isExporting}
                    className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <File className="w-4 h-4" />
                    {t("button.export_as_csv")}
                  </button>
                  <button
                    onClick={() => handleExport("excel")}
                    disabled={isExporting}
                    className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <FileJson className="w-4 h-4" />
                    {t("button.export_as_excel")}
                  </button>
                  <button
                    onClick={() => handleExport("pdf")}
                    disabled={isExporting}
                    className="w-full px-4 py-2 text-left text-sm text-blue-300 hover:bg-slate-700 flex items-center gap-2 transition-colors disabled:opacity-50 border-t border-slate-700"
                  >
                    <Download className="w-4 h-4" />
                    {t("button.export_as_pdf_full_page")}
                  </button>
                </motion.div>
              )}
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
              >
                <motion.div
                  animate={isLoading ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 2, repeat: isLoading ? Infinity : 0 }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                </motion.div>
                {t("button.refresh")}
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center py-20"
          >
            <div className="text-center space-y-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-slate-600 border-t-blue-500 rounded-full mx-auto"
              />
              <p className="text-slate-400">{t("label.loading_credit_analytics_data")}</p>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6"
          >
            <p className="text-red-400">{error}</p>
            <Button
              onClick={fetchCreditAnalytics}
              className="mt-4"
              variant="outline"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {t("button.label_try_again")}
            </Button>
          </motion.div>
        )}

        {/* Key Metrics Summary */}
        {!isLoading && !error && (
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <MetricCard
              title={t("label.total_credit_volume")}
              value={keyMetrics.totalCreditVolume}
              subtitle="Current period"
              trend="up"
              trendValue={keyMetrics.growthRate}
            />
            <MetricCard
              title={t("label.active_borrowers")}
              value={keyMetrics.activeBorrowers}
              subtitle="Verified accounts"
              trend="up"
              trendValue="+18%"
            />
            <MetricCard
              title={t("label.avg_loan_size")}
              value={keyMetrics.avgLoanSize}
              subtitle="Per borrower"
              trend="up"
              trendValue="+12%"
            />
            <MetricCard
              title={t("label.growth_rate")}
              value={keyMetrics.growthRate}
              subtitle="Year-over-year"
              trend="up"
              trendValue="+45%"
            />
          </motion.div>
        )}

        {/* Charts Section - Two Column Layout */}
        {!isLoading && !error && (
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Credit Trend Over Time */}
            <motion.div variants={itemVariants}>
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="flex items-center gap-2 text-white">
                      <TrendingUp className="w-5 h-5" />
                      {t("label.credit_growth_trend")}
                    </CardTitle>
                    <CardDescription className="text-blue-200">
                      {t("label.quarterly_credit_volume_2017_2025")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={creditTrendData}>
                        <defs>
                          <linearGradient
                            id="colorAmount"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor={PROFESSIONAL_COLORS.primary}
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor={PROFESSIONAL_COLORS.primary}
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          dataKey="year"
                          angle={-45}
                          textAnchor="end"
                          height={80}
                          tick={{ fontSize: 12, fill: "#94a3b8" }}
                        />
                        <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="amount"
                          stroke={PROFESSIONAL_COLORS.primary}
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorAmount)"
                          dot={{ fill: PROFESSIONAL_COLORS.primary, r: 5 }}
                          activeDot={{
                            r: 7,
                            fill: PROFESSIONAL_COLORS.warning,
                          }}
                          name="Credit Volume"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Year-over-Year Comparison */}
            <motion.div variants={itemVariants}>
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 border-b border-emerald-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-white">
                      {t("label.year_over_year_comparison")}
                    </CardTitle>
                    <CardDescription className="text-emerald-200">
                      {t("label.2017_2020_vs_q3_2021")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={yoyComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          dataKey="year"
                          tick={{ fontSize: 12, fill: "#94a3b8" }}
                        />
                        <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ paddingTop: "20px" }} />
                        <Bar
                          dataKey="value2017_2020"
                          fill={PROFESSIONAL_COLORS.success}
                          name="2017-2020"
                          radius={[8, 8, 0, 0]}
                          animationDuration={1000}
                        />
                        <Bar
                          dataKey="value2021"
                          fill={PROFESSIONAL_COLORS.warning}
                          name="Q3 2021"
                          radius={[8, 8, 0, 0]}
                          animationDuration={1200}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Age Group Distribution */}
            <motion.div variants={itemVariants}>
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 border-b border-indigo-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-white">
                      {t("label.borrowers_by_age_group")}
                    </CardTitle>
                    <CardDescription className="text-indigo-200">
                      {t("label.q3_2021_distribution")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={ageGroupDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ range, percentage }) =>
                            `${range}: ${percentage}%`
                          }
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="count"
                          onMouseEnter={onPieEnter}
                          animationDuration={800}
                        >
                          {ageGroupDistribution.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Credit Purpose Distribution */}
            <motion.div variants={itemVariants}>
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-pink-600 to-pink-700 border-b border-pink-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-white">
                      {t("label.credit_by_purpose")}
                    </CardTitle>
                    <CardDescription className="text-pink-200">
                      {t("label.q3_2021_breakdown")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={creditPurposeData}
                          cx="50%"
                          cy="50%"
                          innerRadius={80}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                          onMouseEnter={onPieEnter}
                          activeIndex={activeIndexPie}
                          activeShape={renderActiveShape}
                          animationDuration={800}
                        >
                          {creditPurposeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <motion.div
                      className="mt-6 space-y-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: prefersReducedMotion() ? 0 : 0.7 }}
                    >
                      {creditPurposeData.map((item, idx) => (
                        <motion.div
                          key={idx}
                          className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors"
                          whileHover={
                            prefersReducedMotion() ? undefined : { x: 4 }
                          }
                        >
                          <span className="flex items-center gap-3">
                            {/* ⚡ PERFORMANCE: Removed continuous scaling, using static color dot */}
                            <motion.div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: item.color }}
                              whileHover={
                                prefersReducedMotion()
                                  ? undefined
                                  : { scale: 1.3 }
                              }
                              transition={{ type: "tween", duration: 0.2 }}
                            />
                            <span className="text-slate-300">{item.name}</span>
                          </span>
                          <span className="font-bold text-slate-100">
                            {item.value}%
                          </span>
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Gender Distribution */}
            <motion.div variants={itemVariants}>
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-violet-600 to-violet-700 border-b border-violet-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-white">
                      {t("label.distribution_by_gender")}
                    </CardTitle>
                    <CardDescription className="text-violet-200">
                      {t("label.q3_2021_analysis")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={genderDistribution}
                          cx="50%"
                          cy="50%"
                          outerRadius={110}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}%`}
                          onMouseEnter={onPieEnter}
                          animationDuration={800}
                        >
                          {genderDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <motion.div
                      className="mt-6 space-y-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: prefersReducedMotion() ? 0 : 0.7 }}
                    >
                      {genderDistribution.map((item, idx) => (
                        <motion.div
                          key={idx}
                          className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors"
                          whileHover={
                            prefersReducedMotion() ? undefined : { x: 4 }
                          }
                        >
                          <span className="flex items-center gap-3">
                            <motion.div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: item.color }}
                              whileHover={
                                prefersReducedMotion()
                                  ? undefined
                                  : { scale: 1.3 }
                              }
                              transition={{ type: "tween", duration: 0.2 }}
                            />
                            <span className="text-slate-300">{item.name}</span>
                          </span>
                          <span className="font-bold text-slate-100">
                            {item.value}%
                          </span>
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Bank Distribution */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
                <CardHeader className="bg-gradient-to-r from-cyan-600 to-cyan-700 border-b border-cyan-800/50">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-white">
                      {t("label.credit_distribution_by_institution")}
                    </CardTitle>
                    <CardDescription className="text-cyan-200">
                      {t("label.top_banking_institutions_and_market_share")}
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="p-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart
                        data={bankDistributionData}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 12, fill: "#94a3b8" }}
                        />
                        <YAxis
                          dataKey="name"
                          type="category"
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          width={190}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar
                          dataKey="amount"
                          fill={PROFESSIONAL_COLORS.info}
                          name="Amount"
                          radius={[0, 8, 8, 0]}
                          animationDuration={1000}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}

        {/* Regional Summary */}
        {!isLoading && !error && (
          <motion.div variants={itemVariants}>
            <Card className="bg-slate-800 border-slate-700 shadow-xl overflow-hidden hover:border-slate-600 transition-colors">
              <CardHeader className="bg-gradient-to-r from-teal-600 to-teal-700 border-b border-teal-800/50">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <CardTitle className="text-white">
                    {t("label.regional_distribution_summary")}
                  </CardTitle>
                  <CardDescription className="text-teal-200">
                    {t("label.credit_volume_by_region")}
                  </CardDescription>
                </motion.div>
              </CardHeader>
              <CardContent className="p-6">
                <motion.div
                  className="grid grid-cols-2 md:grid-cols-4 gap-4"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {regionData.map((region, idx) => (
                    <motion.div
                      key={idx}
                      variants={itemVariants}
                      whileHover={
                        prefersReducedMotion()
                          ? undefined
                          : { scale: 1.05, y: -4 }
                      }
                      transition={{ type: "tween", duration: 0.2 }}
                      style={{ willChange: "transform" }}
                      className="p-4 bg-gradient-to-br from-teal-900/30 to-cyan-900/30 rounded-lg border border-teal-700/50 hover:border-teal-600/80 transition-colors cursor-pointer group"
                    >
                      <motion.div
                        className="font-medium text-slate-100 group-hover:text-teal-300 transition-colors"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          delay: prefersReducedMotion() ? 0 : idx * 0.05,
                        }}
                      >
                        {region.name}
                      </motion.div>
                      <motion.div
                        className="text-2xl font-bold text-teal-400 mt-2"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          delay: prefersReducedMotion() ? 0 : idx * 0.1 + 0.2,
                          type: "tween",
                          duration: 0.4,
                        }}
                      >
                        {region.value}
                      </motion.div>
                      <motion.div
                        className="text-xs text-slate-400 mt-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          delay: prefersReducedMotion() ? 0 : idx * 0.05 + 0.3,
                        }}
                      >
                        {region.percentage}{t("label.share")}
                      </motion.div>
                    </motion.div>
                  ))}
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Footer Note */}
        {!isLoading && !error && (
          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-lg p-4 text-sm text-slate-300 hover:border-blue-700/50 transition-colors"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: prefersReducedMotion() ? 0 : 1 }}
              className="font-medium text-blue-300 mb-1 flex items-center gap-2"
            >
              {/* ⚡ PERFORMANCE: Removed continuous rotation emoji */}
              <motion.div
                whileHover={
                  prefersReducedMotion() ? undefined : { rotate: 360 }
                }
                transition={{ duration: 0.6 }}
                style={{ willChange: "transform", display: "inline-block" }}
              >
                📊
              </motion.div>
              {t("label.data_source_and_information")}
            </motion.div>
            <p>
              {t("label.this_dashboard_presents_comprehensive_credit_analytics_data")}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
