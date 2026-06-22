import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Filter, RefreshCw } from "lucide-react";
import { DateRange } from "react-day-picker";
import DatePickerWithRange from "@/components/ui/date-picker-with-range";
import { useLanguage } from "@/contexts/LanguageContext";
import {StatusCode} from "@/types/system-settings.ts";

interface CallRecordingFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedAgent: string;
  setSelectedAgent: (value: string) => void;
  selectedStatus: string;
  setSelectedStatus: (value: string) => void;
  selectedClient: string;
  setSelectedClient: (value: string) => void;
  selectedCallType: string;
  setSelectedCallType: (value: string) => void;
  selectedDepartment: string;
  setSelectedDepartment: (value: string) => void;
  selectedLocation: string;
  setSelectedLocation: (value: string) => void;
  selectedCountry: string;
  setSelectedCountry: (value: string) => void;
  selectedLanguage: string;
  setSelectedLanguage: (value: string) => void;
  selectedQuality: string;
  setSelectedQuality: (value: string) => void;
  selectedPriority: string;
  setSelectedPriority: (value: string) => void;
  dateRange: DateRange | undefined;
  setDateRange: React.Dispatch<React.SetStateAction<DateRange | undefined>>;
  autoRefresh: boolean;
  setAutoRefresh: (value: boolean) => void;
  showAdvancedFilters: boolean;
  setShowAdvancedFilters: (value: boolean) => void;
  showStarredOnly: boolean;
  setShowStarredOnly: (value: boolean) => void;
  showArchivedOnly: boolean;
  setShowArchivedOnly: (value: boolean) => void;
  showTranscriptionsOnly: boolean;
  setShowTranscriptionsOnly: (value: boolean) => void;
  onClearFilters: () => void;
  onRefresh: () => void;
  agents?: string[];
  statuses?: StatusCode[];
  callTypes?: string[];
  priorities?: string[];
  locations?: string[];
  countries?: string[];
  languages?: string[];
  clients?: { id: number; name: string }[];
  departments?: any[];
  users?: any[];
  onExport?: () => void;
}

const CallRecordingFilters: React.FC<CallRecordingFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  selectedAgent,
  setSelectedAgent,
  selectedStatus,
  setSelectedStatus,
  selectedClient,
  setSelectedClient,
  selectedCallType,
  setSelectedCallType,
  selectedDepartment,
  setSelectedDepartment,
  selectedLocation,
  setSelectedLocation,
  selectedCountry,
  setSelectedCountry,
  selectedLanguage,
  setSelectedLanguage,
  selectedQuality,
  setSelectedQuality,
  selectedPriority,
  setSelectedPriority,
  dateRange,
  setDateRange,
  autoRefresh,
  setAutoRefresh,
  showAdvancedFilters,
  setShowAdvancedFilters,
  showStarredOnly,
  setShowStarredOnly,
  showArchivedOnly,
  setShowArchivedOnly,
  showTranscriptionsOnly,
  setShowTranscriptionsOnly,
  onClearFilters,
  onRefresh,
  agents = [],
  statuses = [],
  callTypes = [],
  priorities = [],
  locations = [],
  countries = [],
  languages = [],
  clients = [],
  departments = [],
  users = [],
  onExport
}) => {
  const { t } = useLanguage();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          {t("label.filters_and_search")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Basic Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={t("label.call_recording_filters_search_placeholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={selectedAgent} onValueChange={setSelectedAgent}>
            <SelectTrigger>
              <SelectValue placeholder={t("label.select_agent")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Agents">{t("label.all_agents")}</SelectItem>
              {agents.length > 0 ? (
                agents.map((agent) => (
                  <SelectItem key={agent} value={agent}>
                    {agent}
                  </SelectItem>
                ))
              ) : (
                users.map((user) => (
                  <SelectItem key={user.id} value={user.id || user.name}>
                    {user.name || user.email || user.id}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger>
              <SelectValue placeholder={t("label.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Statuses">{t("label.label_all_statuses")}</SelectItem>
              {statuses.length > 0 ? (
                  statuses.map((status) => (
                      <SelectItem key={status.id} value={String(status.code)}>
                        {status.code.charAt(0).toUpperCase() + status.code.slice(1)}
                      </SelectItem>
                  ))
              ) : (
                  <>
                    <SelectItem value="completed">{t("label.completed")}</SelectItem>
                    <SelectItem value="missed">{t("label.missed")}</SelectItem>
                    <SelectItem value="abandoned">{t("label.abandoned")}</SelectItem>
                    <SelectItem value="transferred">{t("label.transferred")}</SelectItem>
                    <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
                  </>
              )}
            </SelectContent>
          </Select>

          <Select value={selectedClient} onValueChange={setSelectedClient}>
            <SelectTrigger>
              <SelectValue placeholder={t("label.client") || "Client"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Clients">{t("label.common_all_clients") || "All Clients"}</SelectItem>
              {clients.length > 0 ? (
                clients.map((client) => (
                  <SelectItem key={client.id} value={String(client.id)}>
                    {client.name}
                  </SelectItem>
                ))
              ) : null}
            </SelectContent>
          </Select>

          <DatePickerWithRange
            date={dateRange}
            setDate={setDateRange}
            className="w-full"
          />
        </div>

        {/* Advanced Filters Toggle */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            {showAdvancedFilters ? t("button.hide") : t("button.cases_campaign_settings_show")} {t("button.advanced_filters")}
          </Button>

          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="auto-refresh"
                checked={autoRefresh}
                onCheckedChange={setAutoRefresh}
              />
              <Label htmlFor="auto-refresh" className="text-sm">
                {t("button.auto_refresh")}
              </Label>
            </div>

            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {t("button.refresh")}
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t">

            <Select value={selectedCallType} onValueChange={setSelectedCallType}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.call_type")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Types">{t("label.call_log_filters_all_types")}</SelectItem>
                {callTypes.length > 0 ? (
                    callTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                    ))
                ) : (
                    <>
                      <SelectItem value="inbound">{t("label.inbound")}</SelectItem>
                      <SelectItem value="outbound">{t("label.outbound")}</SelectItem>
                      <SelectItem value="internal">{t("label.internal")}</SelectItem>
                    </>
                )}
              </SelectContent>
            </Select>

            <Select
              value={selectedDepartment}
              onValueChange={setSelectedDepartment}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.department")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Departments">{t("label.all_departments")}</SelectItem>
                {departments.length > 0 ? (
                  departments.map((dept) => {
                    const deptName = typeof dept === 'string' ? dept : dept.name || dept.id;
                    const deptValue = typeof dept === 'string' ? dept : dept.name || dept.id;
                    return (
                      <SelectItem key={deptValue} value={deptValue}>
                        {deptName}
                      </SelectItem>
                    );
                  })
                ) : (
                  <>
                    <SelectItem value="Customer Service">
                      {t("label.customer_service")}
                    </SelectItem>
                    <SelectItem value="Sales">{t("label.sales")}</SelectItem>
                    <SelectItem value="Technical Support">
                      {t("label.technical_support")}
                    </SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <Select
              value={selectedLocation}
              onValueChange={setSelectedLocation}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.location")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Locations">{t("label.all_locations")}</SelectItem>
                {locations.length > 0 ? (
                  locations.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="Tashkent Office">{t("label.tashkent_office")}</SelectItem>
                    <SelectItem value="Samarkand Office">
                      {t("label.samarkand_office")}
                    </SelectItem>
                    <SelectItem value="Bukhara Office">{t("label.bukhara_office")}</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <Select
              value={selectedCountry}
              onValueChange={setSelectedCountry}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.country")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Countries">{t("label.all_countries")}</SelectItem>
                {countries.length > 0 ? (
                  countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="Uzbekistan">{t("label.uzbekistan")}</SelectItem>
                    <SelectItem value="Russia">{t("label.russia")}</SelectItem>
                    <SelectItem value="Tajikistan">{t("label.tajikistan")}</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <Select
              value={selectedLanguage}
              onValueChange={setSelectedLanguage}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.language")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Languages">{t("label.all_languages")}</SelectItem>
                {languages.length > 0 ? (
                  languages.map((language) => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="Uzbek">{t("label.uz_uz")}</SelectItem>
                    <SelectItem value="Russian">{t("label.ru_ru")}</SelectItem>
                    <SelectItem value="Tajik">{t("label.tajik")}</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <Select value={selectedQuality} onValueChange={setSelectedQuality}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.quality")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Quality">{t("label.all_quality")}</SelectItem>
                <SelectItem value="excellent">{t("label.excellent")}</SelectItem>
                <SelectItem value="good">{t("label.good")}</SelectItem>
                <SelectItem value="fair">{t("label.fair")}</SelectItem>
                <SelectItem value="poor">{t("label.poor")}</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={selectedPriority}
              onValueChange={setSelectedPriority}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.priority")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Priorities">{t("label.all_priorities")}</SelectItem>
                {priorities.length > 0 ? (
                  priorities.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase()}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="high">{t("label.high")}</SelectItem>
                    <SelectItem value="medium">{t("label.medium")}</SelectItem>
                    <SelectItem value="low">{t("label.low")}</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-4 pt-4 border-t">
          <div className="flex items-center space-x-2">
            <Switch
              id="starred-only"
              checked={showStarredOnly}
              onCheckedChange={setShowStarredOnly}
            />
            <Label htmlFor="starred-only" className="text-sm">
              {t("label.starred_only")}
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="archived-only"
              checked={showArchivedOnly}
              onCheckedChange={setShowArchivedOnly}
            />
            <Label htmlFor="archived-only" className="text-sm">
              {t("label.archived_only")}
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="transcriptions-only"
              checked={showTranscriptionsOnly}
              onCheckedChange={setShowTranscriptionsOnly}
            />
            <Label htmlFor="transcriptions-only" className="text-sm">
              {t("label.with_transcriptions")}
            </Label>
          </div>
          <Button variant="outline" size="sm" onClick={onRefresh}>
            {t("button.search")}
          </Button>
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            {t("button.clear_all_filters")}
          </Button>
          {onExport &&
              <Button variant="outline" size="sm" onClick={onExport}>
                {t("button.export")}
              </Button>
          }
        </div>
      </CardContent>
    </Card>
  );
};

export default CallRecordingFilters;