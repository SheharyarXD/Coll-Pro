import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Building,
  User,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle,
  Briefcase,
  Code,
} from "lucide-react";
import { SystemSettingsData } from "@/types/system-settings";
import { useLanguage } from "../contexts/LanguageContext";

interface ClientSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const ClientSettings: React.FC<ClientSettingsProps> = ({
  data,
  onDataChange,
}) => {
  const { t } = useLanguage();
  const [clientSettings, setClientSettings] = useState({
    clientName: "",
    clientCode: "",
    clientIndustry: "",
    clientContactPerson: "",
    clientContactEmail: "",
    clientContactPhone: "",
    clientActive: true,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isModified, setIsModified] = useState(false);

  useEffect(() => {
    if (data && data.clientSettings) {
      setClientSettings({
        clientName: data.clientSettings.clientName || "",
        clientCode: data.clientSettings.clientCode || "",
        clientIndustry: data.clientSettings.clientIndustry || "",
        clientContactPerson: data.clientSettings.clientContactPerson || "",
        clientContactEmail: data.clientSettings.clientContactEmail || "",
        clientContactPhone: data.clientSettings.clientContactPhone || "",
        clientActive:
          data.clientSettings.clientActive !== undefined
            ? data.clientSettings.clientActive
            : true,
      });
      setIsModified(false);
    }
  }, [data]);

  const validateSettings = () => {
    const newErrors: { [key: string]: string } = {};

    if (!clientSettings.clientName.trim()) {
      newErrors.clientName = "Client name is required";
    }

    if (!clientSettings.clientCode.trim()) {
      newErrors.clientCode = "Client code is required";
    }

    if (!clientSettings.clientIndustry.trim()) {
      newErrors.clientIndustry = "Client industry is required";
    }

    if (
      clientSettings.clientContactEmail &&
      !/^\S+@\S+\.\S+$/.test(clientSettings.clientContactEmail)
    ) {
      newErrors.clientContactEmail = "Invalid email format";
    }

    if (
      clientSettings.clientContactPhone &&
      !/^\+?[0-9\s\-()]{8,20}$/.test(clientSettings.clientContactPhone)
    ) {
      newErrors.clientContactPhone = "Invalid phone number format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: any) => {
    setClientSettings((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleUpdateClientSettings = () => {
    if (!validateSettings()) return;

    const updatedData = {
      ...data,
      clientSettings: {
        clientName: clientSettings.clientName,
        clientCode: clientSettings.clientCode,
        clientIndustry: clientSettings.clientIndustry,
        clientContactPerson: clientSettings.clientContactPerson,
        clientContactEmail: clientSettings.clientContactEmail,
        clientContactPhone: clientSettings.clientContactPhone,
        clientActive: clientSettings.clientActive,
      },
    };

    onDataChange(updatedData);
    setIsModified(false);
    console.log("Update Client Settings:", clientSettings);
  };

  const industries = [
    "Financial Services",
    "Healthcare",
    "Education",
    "Retail",
    "Manufacturing",
    "Technology",
    "Telecommunications",
    "Government",
    "Non-profit",
    "Legal Services",
    "Insurance",
    "Real Estate",
    "Hospitality",
    "Transportation",
    "Energy",
    "Other",
  ];

  return (
    <div className="space-y-6">
      {/* Client Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="h-5 w-5" />
            <span>{t("label.client_information")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="clientName"
                className="flex items-center space-x-1"
              >
                <span>{t("label.client_name")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="clientName"
                value={clientSettings.clientName}
                onChange={(e) =>
                  handleInputChange("clientName", e.target.value)
                }
                placeholder={t("label.enter_client_name")}
                className={errors.clientName ? "border-red-500" : ""}
              />
              {errors.clientName && (
                <p className="text-sm text-red-500">{errors.clientName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="clientCode"
                className="flex items-center space-x-1"
              >
                <Code className="h-4 w-4 mr-1" />
                <span>{t("label.client_code")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="clientCode"
                value={clientSettings.clientCode}
                onChange={(e) =>
                  handleInputChange("clientCode", e.target.value)
                }
                placeholder={t("label.enter_client_code")}
                className={errors.clientCode ? "border-red-500" : ""}
              />
              {errors.clientCode && (
                <p className="text-sm text-red-500">{errors.clientCode}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="clientIndustry"
                className="flex items-center space-x-1"
              >
                <Briefcase className="h-4 w-4 mr-1" />
                <span>{t("label.industry")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={clientSettings.clientIndustry}
                onValueChange={(value) =>
                  handleInputChange("clientIndustry", value)
                }
              >
                <SelectTrigger
                  className={errors.clientIndustry ? "border-red-500" : ""}
                >
                  <SelectValue placeholder={t("label.select_industry")} />
                </SelectTrigger>
                <SelectContent>
                  {industries.map((industry) => (
                    <SelectItem key={industry} value={industry}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.clientIndustry && (
                <p className="text-sm text-red-500">{errors.clientIndustry}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="clientActive"
                className="flex items-center space-x-1"
              >
                <span>{t("label.active_status")}</span>
              </Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="clientActive"
                  checked={clientSettings.clientActive}
                  onCheckedChange={(checked) =>
                    handleInputChange("clientActive", checked)
                  }
                />
                <Label htmlFor="clientActive" className="cursor-pointer">
                  {clientSettings.clientActive ? "Active" : "Inactive"}
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-medium">{t("label.contact_information")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label
                  htmlFor="clientContactPerson"
                  className="flex items-center space-x-1"
                >
                  <User className="h-4 w-4 mr-1" />
                  <span>{t("label.contact_person")}</span>
                </Label>
                <Input
                  id="clientContactPerson"
                  value={clientSettings.clientContactPerson}
                  onChange={(e) =>
                    handleInputChange("clientContactPerson", e.target.value)
                  }
                  placeholder={t("label.enter_contact_person_name")}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="clientContactEmail"
                  className="flex items-center space-x-1"
                >
                  <Mail className="h-4 w-4 mr-1" />
                  <span>{t("label.contact_email")}</span>
                </Label>
                <Input
                  id="clientContactEmail"
                  value={clientSettings.clientContactEmail}
                  onChange={(e) =>
                    handleInputChange("clientContactEmail", e.target.value)
                  }
                  placeholder={t("label.enter_contact_email")}
                  className={errors.clientContactEmail ? "border-red-500" : ""}
                />
                {errors.clientContactEmail && (
                  <p className="text-sm text-red-500">
                    {errors.clientContactEmail}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="clientContactPhone"
                  className="flex items-center space-x-1"
                >
                  <Phone className="h-4 w-4 mr-1" />
                  <span>{t("label.contact_phone")}</span>
                </Label>
                <Input
                  id="clientContactPhone"
                  value={clientSettings.clientContactPhone}
                  onChange={(e) =>
                    handleInputChange("clientContactPhone", e.target.value)
                  }
                  placeholder={t("label.enter_contact_phone")}
                  className={errors.clientContactPhone ? "border-red-500" : ""}
                />
                {errors.clientContactPhone && (
                  <p className="text-sm text-red-500">
                    {errors.clientContactPhone}
                  </p>
                )}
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
              onClick={handleUpdateClientSettings}
              disabled={!isModified || Object.keys(errors).length > 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {t("button.update_client_settings")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientSettings;
