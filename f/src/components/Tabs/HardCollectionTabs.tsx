import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { useLanguage } from "@/contexts/LanguageContext.tsx";
import React from "react";
import { CombinedDashboard } from "../HardCollectionPage/Dashboard/CombinedDashboard.tsx";
import { AnalyticsTab } from "./AnalyticsTab.tsx";
import { ApprovalsTab } from "./ApprovalsTab.tsx";
import { CasesTab } from "./CasesTab.tsx";
import { FieldVisitsTab } from "./FieldVisitsTab.tsx";
import { ResearchAnalyticsTab } from "./ResearchAnalyticsTab.tsx";
// import { CampaignManagementTab } from "./CampaignManagementTab.tsx";
import { Activity, BarChart3, FlaskConical, MapPin, Target, UserCheck } from "lucide-react";
import { getProfessionalTranslation } from "../../utils/translations.tsx";

/**
 * Main tabs component for the Hard Collection system
 *
 * Organizes different functional areas into separate tabs with enhanced features:
 * - Combined dashboard with real-time metrics and overview
 * - Unified campaign management with integrated predictive dialer
 * - AI-powered call prioritization
 * - Multi-phone support and disposition tracking
 */
export const HardCollectionTabs: React.FC = () => {
  const {t, language } = useLanguage();

  return (
    <Tabs defaultValue="dashboard" className="space-y-6">
      <TabsList className="grid w-full h-12 grid-cols-6">
        <TabsTrigger value="dashboard" className="text-sm gap-2">
          <Activity className="h-4 w-4" />
          {t("button.dashboard_title")} 
        </TabsTrigger>
        <TabsTrigger value="analytics" className="text-sm gap-2">
          <BarChart3 className="h-4 w-4" />
          {getProfessionalTranslation("analytics", language)}
        </TabsTrigger>
        <TabsTrigger value="research-analytics" className="text-sm gap-2">
          <FlaskConical className="h-4 w-4" />
          {getProfessionalTranslation("researchAnalytics", language)}
        </TabsTrigger>
        <TabsTrigger value="cases" className="text-sm gap-2">
          <Target className="h-4 w-4" />
          {getProfessionalTranslation("cases", language)}
        </TabsTrigger>
        {/* <TabsTrigger value="calls" className="text-sm">
          {getProfessionalTranslation("calls", language)}
        </TabsTrigger> */}
        <TabsTrigger value="field" className="text-sm gap-2">
          <MapPin className="h-4 w-4" />
          {getProfessionalTranslation("fieldVisits", language)}
        </TabsTrigger>
        <TabsTrigger value="approvals" className="text-sm gap-2">
          <UserCheck className="h-4 w-4" />
          {getProfessionalTranslation("approvals", language)}
        </TabsTrigger>
        {/* Campaigns & Dialer tab is intentionally disabled for now */}
        {/* <TabsTrigger value="campaigns" className="text-sm">
          Campaigns & Dialer
        </TabsTrigger> */}
      </TabsList>

      <TabsContent value="dashboard" className="space-y-6">
        <CombinedDashboard />
      </TabsContent>

      <TabsContent value="analytics" className="space-y-6">
        <AnalyticsTab />
      </TabsContent>

      <TabsContent value="research-analytics" className="space-y-6">
        <ResearchAnalyticsTab />
      </TabsContent>

      <TabsContent value="cases" className="space-y-6">
        <CasesTab />
      </TabsContent>

      {/* <TabsContent value="calls" className="space-y-6">
        <CallsTab />
      </TabsContent> */}

      {/* <TabsContent value="campaigns" className="space-y-6">
        <CampaignManagementTab />
      </TabsContent> */}

      <TabsContent value="field" className="space-y-6">
        <FieldVisitsTab />
      </TabsContent>

      <TabsContent value="approvals" className="space-y-6">
        <ApprovalsTab />
      </TabsContent>
    </Tabs>
  );
};
