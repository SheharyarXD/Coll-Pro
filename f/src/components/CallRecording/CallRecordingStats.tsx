import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart3,
  Clock,
  FileAudio,
  TrendingUp,
  Users,
  Globe,
  Languages,
  Building,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface Statistics {
  totalRecordings: number;
  totalDuration: string;
  averageDuration: string;
  // totalSize: string;
  recordingsToday: number;
  recordingsThisWeek: number;
  recordingsThisMonth: number;
  // transcriptionRate: number;
  // complianceRate: number;
  // qualityDistribution: {
  //   excellent: number;
  //   good: number;
  //   fair: number;
  //   poor: number;
  // };
  // locationDistribution: { [key: string]: number };
  // languageDistribution: { [key: string]: number };
  // departmentDistribution: { [key: string]: number };
}

interface CallRecordingStatsProps {
  statistics: Statistics;
}

const CallRecordingStats: React.FC<CallRecordingStatsProps> = ({
  statistics,
}) => {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("label.total_recordings")}
          </CardTitle>
          <FileAudio className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics.totalRecordings}</div>
          <p className="text-xs text-muted-foreground">
            +{statistics.recordingsToday} {t("label.call_recording_stats_today")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("label.total_duration")}</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics.totalDuration}</div>
          <p className="text-xs text-muted-foreground">
            {t("label.avg")}: {statistics.averageDuration}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("label.storage_used")}</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {/*<div className="text-2xl font-bold">{statistics.totalSize}</div>*/}
          <p className="text-xs text-muted-foreground">
            {statistics.recordingsThisWeek} {t("label.call_recording_stats_this_week")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("label.compliance_rate")}</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        {/*<CardContent>*/}
        {/*  <div className="text-2xl font-bold">{statistics.complianceRate}%</div>*/}
        {/*  <p className="text-xs text-muted-foreground">*/}
        {/*    {statistics.transcriptionRate}% transcribed*/}
        {/*  </p>*/}
        {/*</CardContent>*/}
      </Card>

      {/* Quality Distribution */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            {t("label.quality_distribution")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/*{Object.entries(statistics.qualityDistribution).map(([quality, count]) => (*/}
            {/*  <div key={quality} className="flex items-center justify-between">*/}
            {/*    <span className="text-sm capitalize">{quality}</span>*/}
            {/*    <div className="flex items-center gap-2">*/}
            {/*      <div className="w-20 bg-gray-200 rounded-full h-2">*/}
            {/*        <div */}
            {/*          className={`h-2 rounded-full ${*/}
            {/*            quality === 'excellent' ? 'bg-green-500' :*/}
            {/*            quality === 'good' ? 'bg-blue-500' :*/}
            {/*            quality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'*/}
            {/*          }`}*/}
            {/*          style={{ width: `${(count / statistics.totalRecordings) * 100}%` }}*/}
            {/*        />*/}
            {/*      </div>*/}
            {/*      <span className="text-sm font-medium w-8">{count}</span>*/}
            {/*    </div>*/}
            {/*  </div>*/}
            {/*))}*/}
          </div>
        </CardContent>
      </Card>

      {/* Location Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Globe className="h-4 w-4" />
            {t("label.top_locations")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/*{Object.entries(statistics.locationDistribution)*/}
            {/*  .sort(([,a], [,b]) => b - a)*/}
            {/*  .slice(0, 3)*/}
            {/*  .map(([location, count]) => (*/}
            {/*    <div key={location} className="flex items-center justify-between">*/}
            {/*      <span className="text-sm">{location}</span>*/}
            {/*      <span className="text-sm font-medium">{count}</span>*/}
            {/*    </div>*/}
            {/*  ))}*/}
          </div>
        </CardContent>
      </Card>

      {/* Language Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Languages className="h-4 w-4" />
            {t("label.languages")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/*{Object.entries(statistics.languageDistribution)*/}
            {/*  .sort(([,a], [,b]) => b - a)*/}
            {/*  .slice(0, 3)*/}
            {/*  .map(([language, count]) => (*/}
            {/*    <div key={language} className="flex items-center justify-between">*/}
            {/*      <span className="text-sm">{language}</span>*/}
            {/*      <span className="text-sm font-medium">{count}</span>*/}
            {/*    </div>*/}
            {/*  ))}*/}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CallRecordingStats;
