import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    FileDown,
    FileSpreadsheet,
    FileText,
    RefreshCw,
    Search,
    ShieldAlert,
    Sparkles,
    TrendingDown,
    Wallet,
} from "lucide-react";
import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";

export const ResearchAnalyticsTab: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      {/* Header / Hero */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">
                  {t("label.comprehensive_research_andamp_intelligence_center")}
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("label.advanced_analytics_and_strategic_insights_for_collection_ope")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <Button variant="outline" className="gap-2" type="button">
                <RefreshCw className="h-4 w-4" />
                {t("button.refresh")}
              </Button>
              <Button variant="outline" className="gap-2" type="button">
                <FileText className="h-4 w-4" />
                {t("button.pdf")}
              </Button>
              <Button variant="outline" className="gap-2" type="button">
                <FileSpreadsheet className="h-4 w-4" />
                {t("button.excel")}
              </Button>
              <Button variant="outline" className="gap-2" type="button">
                <FileDown className="h-4 w-4" />
                {t("button.csv")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-l-4 border-l-blue-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">{t("label.portfolio_value")}</p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">$11 500 000</p>
                <p className="text-xs text-cyan-400/70">{t("label.10_600_000_outstanding")}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <Wallet className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-l-4 border-l-green-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">{t("message.recovery_rate_q6jaet")}</p>
                <p className="text-4xl font-bold text-cyan-400 mb-2">7.8%</p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[45%] rounded-full bg-green-500/60" />
                </div>
                <p className="mt-2 text-xs text-cyan-400/70">{t("label.100_000_recovered")}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <Sparkles className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-l-4 border-l-purple-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">{t("label.active_cases")}</p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">3</p>
                <p className="text-xs text-cyan-400/70">{t("label.0_settled")}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <TrendingDown className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-l-4 border-l-orange-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">{t("button.performance")}</p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">{t("label.lagging")}</p>
                <p className="text-xs text-cyan-400/70">{t("label.industry_position")}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <ShieldAlert className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sub-tabs row (static) */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-2 p-2">
          <Button className="h-9" type="button">
            {t("button.executive")}
          </Button>
          <Button variant="outline" className="h-9" type="button">
            {t("button.portfolio")}
          </Button>
          <Button variant="outline" className="h-9" type="button">
            {t("button.operations")}
          </Button>
          <Button variant="outline" className="h-9" type="button">
            {t("button.performance")}
          </Button>
          <Button variant="outline" className="h-9" type="button">
            {t("button.risk")}
          </Button>
          <Button variant="outline" className="h-9" type="button">
            {t("button.insights")}
          </Button>
        </CardContent>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("label.executive_summary")}</CardTitle>
          <div className="text-xs text-muted-foreground">{t("label.report_period_24_11_2025_24_12_2025")}</div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="text-sm font-semibold">{t("label.critical_issues")}</div>
            <div className="rounded-lg border border-red-500/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">
              {t("label.contact_success_rate_at_0_0_below_acceptable_threshold")}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold">{t("label.key_wins")}</div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">
              {t("label.900_000_total_recovered")}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold">{t("label.executive_insights")}</div>
            <div className="space-y-2">
              <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
                {t("label.portfolio_recovery_rate_of_7_8_below_target")}
              </div>
              <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
                {t("label.3_active_cases_requiring_management_attention")}
              </div>
              <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
                {t("label.0_contact_attempts_made_with_0_success_rate")}
              </div>
              <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
                {t("label.0_field_visits_completed_successfully")}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
