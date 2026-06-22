import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
import {
  Clock,
  Database,
  Globe,
  Calendar,
  CheckCircle,
  AlertCircle,
  Wifi,
  WifiOff,
} from "lucide-react";
import { SystemSettingsData } from "../types/system-settings";
import { ApiResponse } from "@/types/api.ts";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { toast } from "@/components/ui/use-toast.ts";
import { format } from "date-fns";
import { useLanguage } from "../contexts/LanguageContext";

interface GeneralSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({
  data,
  onDataChange,
}) => {
  const { t } = useLanguage();
  const [generalSettings, setGeneralSettings] = useState({
    systemName: "",
    timezone: "",
    dateFormat: "dd-MM-yyyy",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isModified, setIsModified] = useState(false);
  const [datePreview, setDatePreview] = useState("");
  useEffect(() => {
    if (data) {
      setDatePreview(format(new Date(), data?.dateFormat || "dd-MM-yyyy"));
      setGeneralSettings({
        systemName: data.systemName,
        timezone: data.timezone,
        dateFormat: data.dateFormat,
      });
      setIsModified(false);
    }
  }, [data]);

  const validateSettings = () => {
    const newErrors: { [key: string]: string } = {};

    if (!generalSettings.systemName.trim()) {
      newErrors.systemName = "System name is required";
    }

    if (!generalSettings.timezone.trim()) {
      newErrors.timezone = "Timezone is required";
    }

    if (!generalSettings.dateFormat.trim()) {
      newErrors.dateFormat = "Date format is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === "dateFormat") {
      setDatePreview(format(new Date(), value));
    }
    setGeneralSettings((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleUpdateGeneralSettings = async () => {
    
    if (!validateSettings()) return;

    const updatedData = {
      ...data,
      systemName: generalSettings.systemName,
      timezone: generalSettings.timezone,
      dateFormat: generalSettings.dateFormat,
    };
    const response: ApiResponse = await apiClient.post(
      API_ENDPOINTS.BULK_UPDATE_BUSINESS_SETTING,
      {
        systemName: generalSettings.systemName,
        timezone: generalSettings.timezone,
        dateFormat: generalSettings.dateFormat,
      },
    );
    if (!response.success) {
      // Show success feedback
      toast({
        title: t("message.sip_setting_updated"),
        description: response.message,
        variant: "destructive",
      });
    }
    // onDataChange(updatedData);
    setIsModified(false);
  };

  const timezones = [
    "UTC-12",
    "UTC-11",
    "UTC-10",
    "UTC-9",
    "UTC-8",
    "UTC-7",
    "UTC-6",
    "UTC-5",
    "UTC-4",
    "UTC-3",
    "UTC-2",
    "UTC-1",
    "UTC+0",
    "UTC+1",
    "UTC+2",
    "UTC+3",
    "UTC+4",
    "UTC+5",
    "UTC+6",
    "UTC+7",
    "UTC+8",
    "UTC+9",
    "UTC+10",
    "UTC+11",
    "UTC+12",
  ];

  const dateFormats = [
    { name: "MM/DD/YYYY", value: "MM/dd/yyyy" },
    { name: "DD/MM/YYYY", value: "dd/MM/yyyy" },
    { name: "DD-MM-YYYY", value: "dd-MM-yyyy" },
    { name: "YYYY-MM-DD", value: "yyyy-MM-dd" },
    { name: "MMM DD, YYYY", value: "MMM dd, yyyy" },
    { name: "DD MMM YYYY", value: "dd MMM yyyy" },
  ];

  return (
    <div className="space-y-6">
      {/* System Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>{t("label.system_status")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div
                className={`p-2 rounded-full ${data.systemStatus.database === "Online" ? "bg-green-100" : "bg-red-100"}`}
              >
                <Database
                  className={`h-4 w-4 ${data.systemStatus.database === "Online" ? "text-green-600" : "text-red-600"}`}
                />
              </div>
              <div>
                <p className="text-sm font-medium">{t("label.database")}</p>
                <Badge
                  variant={
                    data.systemStatus.database === "Online"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.database}
                </Badge>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div
                className={`p-2 rounded-full ${data.systemStatus.telephony === "Connected" ? "bg-green-100" : "bg-red-100"}`}
              >
                {data.systemStatus.telephony === "Connected" ? (
                  <Wifi className="h-4 w-4 text-green-600" />
                ) : (
                  <WifiOff className="h-4 w-4 text-red-600" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">{t("label.telephony")}</p>
                <Badge
                  variant={
                    data.systemStatus.telephony === "Connected"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.telephony}
                </Badge>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div
                className={`p-2 rounded-full ${data.systemStatus.crmSync === "Active" ? "bg-green-100" : "bg-red-100"}`}
              >
                <CheckCircle
                  className={`h-4 w-4 ${data.systemStatus.crmSync === "Active" ? "text-green-600" : "text-red-600"}`}
                />
              </div>
              <div>
                <p className="text-sm font-medium">{t("label.crm_sync")}</p>
                <Badge
                  variant={
                    data.systemStatus.crmSync === "Active"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.crmSync}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* General Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>{t("label.general_configuration")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="systemName"
                className="flex items-center space-x-1"
              >
                <span>{t("label.system_name")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="systemName"
                value={generalSettings.systemName}
                onChange={(e) =>
                  handleInputChange("systemName", e.target.value)
                }
                placeholder={t("label.enter_system_name")}
                className={errors.systemName ? "border-red-500" : ""}
              />
              {errors.systemName && (
                <p className="text-sm text-red-500">{errors.systemName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone" className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{t("label.timezone")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={generalSettings.timezone}
                onValueChange={(value) => handleInputChange("timezone", value)}
              >
                <SelectTrigger
                  className={errors.timezone ? "border-red-500" : ""}
                >
                  <SelectValue placeholder={t("label.select_timezone")} />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.timezone && (
                <p className="text-sm text-red-500">{errors.timezone}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="dateFormat"
                className="flex items-center space-x-1"
              >
                <Calendar className="h-4 w-4" />
                <span>{t("label.date_format")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={generalSettings.dateFormat}
                onValueChange={(value) =>
                  handleInputChange("dateFormat", value)
                }
              >
                <SelectTrigger
                  className={errors.dateFormat ? "border-red-500" : ""}
                >
                  <SelectValue placeholder={t("label.select_date_format")} />
                </SelectTrigger>
                <SelectContent>
                  {dateFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      {format.name} {t("label.e_g")}{" "}
                      {new Date()
                        .toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        })
                        .replace(
                          /(\d+)\/(\d+)\/(\d+)/,
                          format.name
                            .replace("YYYY", "$3")
                            .replace("MM", "$1")
                            .replace("DD", "$2"),
                        )}
                      )
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.dateFormat && (
                <p className="text-sm text-red-500">{errors.dateFormat}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-gray-600">
                {t("label.current_date_preview")}
              </Label>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-mono">{datePreview}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isModified && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    {t("label.you_have_unsaved_changes")}
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <Button
              onClick={handleUpdateGeneralSettings}
              disabled={!isModified || Object.keys(errors).length > 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {t("button.update_general_settings")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneralSettings;
