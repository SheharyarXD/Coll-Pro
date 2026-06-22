import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Card, CardHeader } from "./ui/card";
import {
  ArrowLeft,
  Home,
  BarChart3,
  Activity,
  Users,
  Target,
  DollarSign,
  Shield,
  Mail,
  Settings,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface ReportNavigationProps {
  currentReport: string;
  relatedReports?: Array<{
    path: string;
    title: string;
    icon: React.ComponentType<any>;
  }>;
}

export const ReportNavigation: React.FC<ReportNavigationProps> = ({
  currentReport,
  relatedReports = [],
}) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const defaultRelatedReports = [
    { path: "/dashboard", title: "Dashboard", icon: Home },
    { path: "/collector-performance", title: "Performance", icon: BarChart3 },
    { path: "/daily-activity", title: "Daily Activity", icon: Activity },
    { path: "/promise-to-pay", title: "Promise to Pay", icon: Target },
    { path: "/payment-history", title: "Payments", icon: DollarSign },
    { path: "/legal-report", title: "Legal", icon: Shield },
    { path: "/sms-analytics", title: "SMS Analytics", icon: Mail },
    { path: "/aging-report", title: "Aging Report", icon: Clock },
    { path: "/team-performance", title: "Team", icon: Users },
  ];

  const reports =
    relatedReports.length > 0 ? relatedReports : defaultRelatedReports;
  const filteredReports = reports.filter(
    (report) => report.path !== currentReport,
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/reports-overview")}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t("button.back_to_reports")}</span>
            </Button>
            <div className="border-l h-6 border-gray-300" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="flex items-center space-x-2"
            >
              <Home className="h-4 w-4" />
              <span>{t("button.dashboard_title")}</span>
            </Button>
          </div>
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-sm text-gray-500 hidden md:block">
              {t("label.quick_access")}
            </span>
            {filteredReports.slice(0, 6).map((report) => {
              const IconComponent = report.icon;
              return (
                <Button
                  key={report.path}
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(report.path)}
                  className="flex items-center space-x-1"
                >
                  <IconComponent className="h-3 w-3" />
                  <span className="hidden lg:inline">{report.title}</span>
                </Button>
              );
            })}
            {filteredReports.length > 6 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/reports-overview")}
                className="flex items-center space-x-1"
              >
                <Settings className="h-3 w-3" />
                <span>{t("button.more")}</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  );
};
