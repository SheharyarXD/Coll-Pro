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
import { Slider } from "@/components/ui/slider";
import VirtualOperatorCrud from "./VirtualOperator";
import { Badge } from "@/components/ui/badge";
import { ApiResponse } from "@/types/api";
import apiClient from "@/lib/api";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Bot,
  Phone,
  Settings,
  AlertCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import { SystemSettingsData } from "@/types/system-settings";
import { useLanguage } from "../contexts/LanguageContext";

interface AIDialerSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const AIDialerSettings: React.FC<AIDialerSettingsProps> = ({
  data,
  onDataChange,
}) => {
  const { t } = useLanguage();
  const [dialerSettings, setDialerSettings] = useState({
    dialingMode: "Progressive",
    maxAttempts: 3,
    callTimeout: 30,
    predictiveRatio: 1.2,
    enableAI: true,
    aiModel: "gpt-4",
    voiceSpeed: 1.0,
    retryInterval: 300,
    maxConcurrentCalls: 10,
    abandonmentThreshold: 3,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isModified, setIsModified] = useState(false);

  useEffect(() => {
    if (data?.aiDialerSettings) {
      setDialerSettings({
        dialingMode: data.aiDialerSettings.dialingMode || "manual",
        maxAttempts: data.aiDialerSettings.maxAttempts || 3,
        callTimeout: data.aiDialerSettings.callTimeout || 30,
        predictiveRatio: data.aiDialerSettings.predictiveRatio || 1.2,
        enableAI: data.aiDialerSettings.enableAI || true,
        aiModel: data.aiDialerSettings.aiModel || "gpt-4",
        voiceSpeed: data.aiDialerSettings.voiceSpeed || 1.0,
        retryInterval: data.aiDialerSettings.retryInterval || 300,
        maxConcurrentCalls: data.aiDialerSettings.maxConcurrentCalls || 10,
        abandonmentThreshold: data.aiDialerSettings.abandonmentThreshold || 3,
      });
      setIsModified(false);
    }
  }, [data]);

  const validateSettings = () => {
    const newErrors: { [key: string]: string } = {};

    if (dialerSettings.maxAttempts < 1 || dialerSettings.maxAttempts > 10) {
      newErrors.maxAttempts = "Max attempts must be between 1 and 10";
    }

    if (dialerSettings.callTimeout < 10 || dialerSettings.callTimeout > 120) {
      newErrors.callTimeout = "Call timeout must be between 10 and 120 seconds";
    }

    if (
      dialerSettings.maxConcurrentCalls < 1 ||
      dialerSettings.maxConcurrentCalls > 50
    ) {
      newErrors.maxConcurrentCalls =
        "Max concurrent calls must be between 1 and 50";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    field: string,
    value: string | boolean | number,
  ) => {
    setDialerSettings((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleUpdateDialerSettings = () => {
    if (!validateSettings()) return;

    const updatedData = {
      ...data,
      aiDialerSettings: {
        dialingMode: dialerSettings.dialingMode,
        maxAttempts: dialerSettings.maxAttempts,
        callTimeout: dialerSettings.callTimeout,
        predictiveRatio: dialerSettings.predictiveRatio,
        enableAI: dialerSettings.enableAI,
        aiModel: dialerSettings.aiModel,
        voiceSpeed: dialerSettings.voiceSpeed,
        retryInterval: dialerSettings.retryInterval,
        maxConcurrentCalls: dialerSettings.maxConcurrentCalls,
        abandonmentThreshold: dialerSettings.abandonmentThreshold,
      },
    };

    onDataChange(updatedData);
    setIsModified(false);
    console.log("Update AI Dialer Settings:", dialerSettings);
  };

  const dialingModes = [
    {
      value: "Progressive",
      label: "Progressive",
      description: "Dials one number at a time",
    },
    {
      value: "Predictive",
      label: "Predictive",
      description: "Dials multiple numbers based on agent availability",
    },
    {
      value: "Preview",
      label: "Preview",
      description: "Agent reviews contact before dialing",
    },
    {
      value: "Power",
      label: "Power",
      description: "Automated dialing with agent connection",
    },
  ];

  const aiModels = [
    { value: "gpt-4", label: "GPT-4", description: "Advanced AI model" },
    {
      value: "gpt-3.5-turbo",
      label: "GPT-3.5 Turbo",
      description: "Fast and efficient",
    },
    { value: "claude-3", label: "Claude 3", description: "Anthropic AI model" },
  ];

  return (
    <div className="space-y-6">
      {/* Dialer Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Phone className="h-5 w-5" />
            <span>{t("label.dialer_configuration")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dialingMode">{t("label.dialing_mode")}</Label>
              <Select
                value={dialerSettings.dialingMode}
                onValueChange={(value) =>
                  handleInputChange("dialingMode", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.select_dialing_mode")} />
                </SelectTrigger>
                <SelectContent>
                  {dialingModes.map((mode) => (
                    <SelectItem key={mode.value} value={mode.value}>
                      <div>
                        <div className="font-medium">{mode.label}</div>
                        <div className="text-sm text-gray-500">
                          {mode.description}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxAttempts">{t("label.max_attempts")}</Label>
              <Input
                id="maxAttempts"
                type="number"
                value={dialerSettings.maxAttempts}
                onChange={(e) =>
                  handleInputChange("maxAttempts", parseInt(e.target.value))
                }
                min={1}
                max={10}
                className={errors.maxAttempts ? "border-red-500" : ""}
              />
              {errors.maxAttempts && (
                <p className="text-sm text-red-500">{errors.maxAttempts}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="callTimeout">{t("label.call_timeout_seconds")}</Label>
              <Input
                id="callTimeout"
                type="number"
                value={dialerSettings.callTimeout}
                onChange={(e) =>
                  handleInputChange("callTimeout", parseInt(e.target.value))
                }
                min={10}
                max={120}
                className={errors.callTimeout ? "border-red-500" : ""}
              />
              {errors.callTimeout && (
                <p className="text-sm text-red-500">{errors.callTimeout}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxConcurrentCalls">{t("label.max_concurrent_calls")}</Label>
              <Input
                id="maxConcurrentCalls"
                type="number"
                value={dialerSettings.maxConcurrentCalls}
                onChange={(e) =>
                  handleInputChange(
                    "maxConcurrentCalls",
                    parseInt(e.target.value),
                  )
                }
                min={1}
                max={50}
                className={errors.maxConcurrentCalls ? "border-red-500" : ""}
              />
              {errors.maxConcurrentCalls && (
                <p className="text-sm text-red-500">
                  {errors.maxConcurrentCalls}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>
                {t("label.predictive_ratio")} {dialerSettings.predictiveRatio.toFixed(1)}
              </Label>
              <Slider
                value={[dialerSettings.predictiveRatio]}
                onValueChange={(value) =>
                  handleInputChange("predictiveRatio", value[0])
                }
                min={1.0}
                max={3.0}
                step={0.1}
                className="w-full"
              />
              <p className="text-sm text-gray-600">
                {t("label.ratio_of_calls_to_agents_higher_more_aggressive")}
              </p>
            </div>

            <div className="space-y-2">
              <Label>
                {t("label.retry_interval_seconds")} {dialerSettings.retryInterval}
              </Label>
              <Slider
                value={[dialerSettings.retryInterval]}
                onValueChange={(value) =>
                  handleInputChange("retryInterval", value[0])
                }
                min={60}
                max={1800}
                step={60}
                className="w-full"
              />
              <p className="text-sm text-gray-600">
                {t("label.time_between_retry_attempts")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <VirtualOperatorCrud/>

      {/* AI Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span>{t("label.ai_configuration")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("label.enable_ai_assistant")}</Label>
              <p className="text-sm text-gray-600">
                {t("label.use_ai_to_assist_with_call_handling")}
              </p>
            </div>
            <Switch
              checked={dialerSettings.enableAI}
              onCheckedChange={(value) => handleInputChange("enableAI", value)}
            />
          </div>

          {dialerSettings.enableAI && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="aiModel">{t("label.ai_model")}</Label>
                <Select
                  value={dialerSettings.aiModel}
                  onValueChange={(value) => handleInputChange("aiModel", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("label.select_ai_model")} />
                  </SelectTrigger>
                  <SelectContent>
                    {aiModels.map((model) => (
                      <SelectItem key={model.value} value={model.value}>
                        <div>
                          <div className="font-medium">{model.label}</div>
                          <div className="text-sm text-gray-500">
                            {model.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>
                  {t("label.voice_speed")} {dialerSettings.voiceSpeed.toFixed(1)}{t("label.x")}
                </Label>
                <Slider
                  value={[dialerSettings.voiceSpeed]}
                  onValueChange={(value) =>
                    handleInputChange("voiceSpeed", value[0])
                  }
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  className="w-full"
                />
                <p className="text-sm text-gray-600">
                  {t("label.speech_speed_for_ai_voice_responses")}
                </p>
              </div>

              <div className="space-y-2">
                <Label>
                  {t("label.abandonment_threshold")} {dialerSettings.abandonmentThreshold}%
                </Label>
                <Slider
                  value={[dialerSettings.abandonmentThreshold]}
                  onValueChange={(value) =>
                    handleInputChange("abandonmentThreshold", value[0])
                  }
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                />
                <p className="text-sm text-gray-600">
                  {t("label.maximum_allowable_call_abandonment_rate")}
                </p>
              </div>
            </div>
          )}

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
              onClick={handleUpdateDialerSettings}
              disabled={!isModified || Object.keys(errors).length > 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Settings className="h-4 w-4 mr-2" />
              {t("button.update_dialer_settings")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>{t("label.performance_metrics")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Target className="h-5 w-5 text-blue-600" />
                <p className="text-2xl font-bold text-blue-600">85.2%</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.contact_rate")}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Phone className="h-5 w-5 text-green-600" />
                <p className="text-2xl font-bold text-green-600">1,456</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.calls_today")}</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Bot className="h-5 w-5 text-purple-600" />
                <p className="text-2xl font-bold text-purple-600">92.1%</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.ai_accuracy")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIDialerSettings;
