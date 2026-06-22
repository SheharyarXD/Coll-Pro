import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Separator } from "../components/ui/separator";
import { MessageSquare, Send, Settings, AlertCircle } from "lucide-react";
import { SystemSettingsData } from "../types/system-settings";
import { useLanguage } from "../contexts/LanguageContext";

interface SMSSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const SMSSettings: React.FC<SMSSettingsProps> = ({ data, onDataChange }) => {
  const { t } = useLanguage();
  const [smsSettings, setSmsSettings] = useState({
    defaultSenderId: "",
    autoReplyEnabled: false,
    autoReplyMessage: "",
    maxMessageLength: 160,
    deliveryReports: true,
    scheduleEnabled: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isModified, setIsModified] = useState(false);

  useEffect(() => {
    if (data.smsSettings) {
      setSmsSettings({
        defaultSenderId: data.smsSettings.defaultSenderId,
        autoReplyEnabled: data.smsSettings.autoReplyEnabled,
        autoReplyMessage:
          "Thank you for your message. We will get back to you soon.",
        maxMessageLength: 160,
        deliveryReports: true,
        scheduleEnabled: false,
      });
      setIsModified(false);
    }
  }, [data]);

  const validateSettings = () => {
    const newErrors: { [key: string]: string } = {};

    if (!smsSettings.defaultSenderId.trim()) {
      newErrors.defaultSenderId = "Default sender ID is required";
    } else if (smsSettings.defaultSenderId.length > 11) {
      newErrors.defaultSenderId = "Sender ID cannot exceed 11 characters";
    }

    if (smsSettings.autoReplyEnabled && !smsSettings.autoReplyMessage.trim()) {
      newErrors.autoReplyMessage =
        "Auto-reply message is required when auto-reply is enabled";
    }

    if (smsSettings.autoReplyMessage.length > smsSettings.maxMessageLength) {
      newErrors.autoReplyMessage = `Message cannot exceed ${smsSettings.maxMessageLength} characters`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    field: string,
    value: string | boolean | number,
  ) => {
    setSmsSettings((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleUpdateSMSSettings = () => {
    if (!validateSettings()) return;

    const updatedData = {
      ...data,
      smsSettings: {
        defaultSenderId: smsSettings.defaultSenderId,
        autoReplyEnabled: smsSettings.autoReplyEnabled,
        autoReplyMessage: smsSettings.autoReplyMessage || "",
        maxMessageLength: smsSettings.maxMessageLength || 160,
        deliveryReports: smsSettings.deliveryReports || false,
        scheduleEnabled: smsSettings.scheduleEnabled || false,
      },
    };

    onDataChange(updatedData);
    setIsModified(false);
    console.log("Update SMS Settings:", smsSettings);
  };

  return (
    <div className="space-y-6">
      {/* SMS Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>{t("label.sms_configuration")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="defaultSenderId"
                className="flex items-center space-x-1"
              >
                <span>{t("label.default_sender_id")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="defaultSenderId"
                value={smsSettings.defaultSenderId}
                onChange={(e) =>
                  handleInputChange("defaultSenderId", e.target.value)
                }
                placeholder={t("label.enter_sender_id")}
                maxLength={11}
                className={errors.defaultSenderId ? "border-red-500" : ""}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  {errors.defaultSenderId || "Alphanumeric, max 11 characters"}
                </span>
                <span>{smsSettings.defaultSenderId.length}/11</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t("label.message_length_limit")}</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={smsSettings.maxMessageLength}
                  onChange={(e) =>
                    handleInputChange(
                      "maxMessageLength",
                      parseInt(e.target.value),
                    )
                  }
                  min={160}
                  max={1600}
                  step={160}
                />
                <Badge variant="outline">{t("label.characters_klhrhm")}</Badge>
              </div>
              <p className="text-xs text-gray-500">
                {t("label.standard_sms_160_long_sms_1600")}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>{t("label.auto_reply")}</Label>
                <p className="text-sm text-gray-600">
                  {t("label.automatically_respond_to_incoming_sms_messages")}
                </p>
              </div>
              <Switch
                checked={smsSettings.autoReplyEnabled}
                onCheckedChange={(value) =>
                  handleInputChange("autoReplyEnabled", value)
                }
              />
            </div>

            {smsSettings.autoReplyEnabled && (
              <div className="space-y-2">
                <Label htmlFor="autoReplyMessage">{t("label.auto_reply_message")}</Label>
                <Textarea
                  id="autoReplyMessage"
                  value={smsSettings.autoReplyMessage}
                  onChange={(e) =>
                    handleInputChange("autoReplyMessage", e.target.value)
                  }
                  placeholder={t("label.enter_your_auto_reply_message")}
                  maxLength={smsSettings.maxMessageLength}
                  className={errors.autoReplyMessage ? "border-red-500" : ""}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>
                    {errors.autoReplyMessage ||
                      "Message sent automatically to new conversations"}
                  </span>
                  <span>
                    {smsSettings.autoReplyMessage.length}/
                    {smsSettings.maxMessageLength}
                  </span>
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>{t("label.delivery_reports")}</Label>
                <p className="text-sm text-gray-600">
                  {t("label.track_message_delivery_status")}
                </p>
              </div>
              <Switch
                checked={smsSettings.deliveryReports}
                onCheckedChange={(value) =>
                  handleInputChange("deliveryReports", value)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>{t("label.schedule_messages")}</Label>
                <p className="text-sm text-gray-600">
                  {t("label.allow_scheduling_of_sms_messages")}
                </p>
              </div>
              <Switch
                checked={smsSettings.scheduleEnabled}
                onCheckedChange={(value) =>
                  handleInputChange("scheduleEnabled", value)
                }
              />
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
              onClick={handleUpdateSMSSettings}
              disabled={!isModified || Object.keys(errors).length > 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Send className="h-4 w-4 mr-2" />
              {t("button.update_sms_settings")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SMS Statistics Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>{t("label.sms_statistics")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">1,234</p>
              <p className="text-sm text-gray-600">{t("label.messages_sent")}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">98.5%</p>
              <p className="text-sm text-gray-600">{t("label.delivery_rate_6vnkb0")}</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-2xl font-bold text-orange-600">567</p>
              <p className="text-sm text-gray-600">{t("label.pending")}</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">12</p>
              <p className="text-sm text-gray-600">{t("message.dashboard_status_failed")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SMSSettings;
