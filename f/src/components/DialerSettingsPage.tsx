import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Phone, Settings, Volume2, Clock, Users, Shield } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface DialerSettingsData {
  dialerMode: string;
  maxConcurrentCalls: number;
  callTimeoutSeconds: number;
  retryAttempts: number;
  outgoingCallerId: string;
  enableCallRecording: boolean;
  dialPrefix: string;
  predictiveRatio: number;
  enableAMD: boolean;
  voiceDropDelay: number;
  enableDNC: boolean;
  workingHoursStart: string;
  workingHoursEnd: string;
  timezone: string;
}

const DialerSettingsPage: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<DialerSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [dialerMode, setDialerMode] = useState<string>("");
  const [maxConcurrentCalls, setMaxConcurrentCalls] = useState<number>(1);
  const [callTimeoutSeconds, setCallTimeoutSeconds] = useState<number>(30);
  const [retryAttempts, setRetryAttempts] = useState<number>(3);
  const [outgoingCallerId, setOutgoingCallerId] = useState<string>("");
  const [enableCallRecording, setEnableCallRecording] =
    useState<boolean>(false);
  const [dialPrefix, setDialPrefix] = useState<string>("");
  const [predictiveRatio, setPredictiveRatio] = useState<number>(1.2);
  const [enableAMD, setEnableAMD] = useState<boolean>(false);
  const [voiceDropDelay, setVoiceDropDelay] = useState<number>(3);
  const [enableDNC, setEnableDNC] = useState<boolean>(true);
  const [workingHoursStart, setWorkingHoursStart] = useState<string>("09:00");
  const [workingHoursEnd, setWorkingHoursEnd] = useState<string>("17:00");
  const [timezone, setTimezone] = useState<string>("UTC");

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const mockData = {
          dialerMode: "Predictive",
          maxConcurrentCalls: 5,
          callTimeoutSeconds: 45,
          retryAttempts: 3,
          outgoingCallerId: "+1234567890",
          enableCallRecording: true,
          dialPrefix: "9",
          predictiveRatio: 1.5,
          enableAMD: true,
          voiceDropDelay: 3,
          enableDNC: true,
          workingHoursStart: "09:00",
          workingHoursEnd: "17:00",
          timezone: "America/New_York",
        };

        setData(mockData);
        setDialerMode(mockData.dialerMode);
        setMaxConcurrentCalls(mockData.maxConcurrentCalls);
        setCallTimeoutSeconds(mockData.callTimeoutSeconds);
        setRetryAttempts(mockData.retryAttempts);
        setOutgoingCallerId(mockData.outgoingCallerId);
        setEnableCallRecording(mockData.enableCallRecording);
        setDialPrefix(mockData.dialPrefix);
        setPredictiveRatio(mockData.predictiveRatio);
        setEnableAMD(mockData.enableAMD);
        setVoiceDropDelay(mockData.voiceDropDelay);
        setEnableDNC(mockData.enableDNC);
        setWorkingHoursStart(mockData.workingHoursStart);
        setWorkingHoursEnd(mockData.workingHoursEnd);
        setTimezone(mockData.timezone);
      } catch (err) {
        setError(t("message.failed_to_fetch_dialer_settings_oamsy8"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    
    setSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const updatedData = {
        dialerMode,
        maxConcurrentCalls,
        callTimeoutSeconds,
        retryAttempts,
        outgoingCallerId,
        enableCallRecording,
        dialPrefix,
        predictiveRatio,
        enableAMD,
        voiceDropDelay,
        enableDNC,
        workingHoursStart,
        workingHoursEnd,
        timezone,
      };

      setData(updatedData);
      alert("Dialer settings saved successfully!");
    } catch (err) {
      setError(t("message.failed_to_save_dialer_settings"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">{t("label.loading_dialer_settings")}</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex items-center gap-3 mb-6">
        <Phone className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold">{t("label.dialer_settings")}</h1>
          <p className="text-gray-600">
            {t("label.configure_your_dialer_system_settings_and_preferences")}
          </p>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            {t("label.general")}
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2">
            <Volume2 className="h-4 w-4" />
            {t("label.advanced")}
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {t("button.hard_collection_tabs_schedule")}
          </TabsTrigger>
          <TabsTrigger value="compliance" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            {t("label.compliance")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                {t("label.basic_dialer_configuration")}
              </CardTitle>
              <CardDescription>
                {t("label.configure_the_fundamental_settings_for_your_dialer_system")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="dialerMode">{t("label.dialer_mode")}</Label>
                  <Select value={dialerMode} onValueChange={setDialerMode}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_dialer_mode")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Manual">{t("label.manual_dial")}</SelectItem>
                      <SelectItem value="Preview">{t("label.preview_dial")}</SelectItem>
                      <SelectItem value="Progressive">
                        {t("label.progressive_dial")}
                      </SelectItem>
                      <SelectItem value="Predictive">
                        {t("label.predictive_dial")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2 mt-2">
                    <Badge
                      variant={
                        dialerMode === "Predictive" ? "default" : "secondary"
                      }
                    >
                      {dialerMode}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxConcurrentCalls">
                    {t("label.max_concurrent_calls")}
                  </Label>
                  <Input
                    id="maxConcurrentCalls"
                    type="number"
                    min="1"
                    max="50"
                    value={maxConcurrentCalls}
                    onChange={(e) =>
                      setMaxConcurrentCalls(parseInt(e.target.value) || 1)
                    }
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.maximum_number_of_simultaneous_calls")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="callTimeout">{t("label.call_timeout_seconds")}</Label>
                  <Input
                    id="callTimeout"
                    type="number"
                    min="10"
                    max="120"
                    value={callTimeoutSeconds}
                    onChange={(e) =>
                      setCallTimeoutSeconds(parseInt(e.target.value) || 30)
                    }
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.time_to_wait_before_hanging_up")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="retryAttempts">{t("label.retry_attempts")}</Label>
                  <Input
                    id="retryAttempts"
                    type="number"
                    min="0"
                    max="10"
                    value={retryAttempts}
                    onChange={(e) =>
                      setRetryAttempts(parseInt(e.target.value) || 0)
                    }
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.number_of_retry_attempts_for_failed_calls")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="outgoingCallerId">{t("label.outgoing_caller_id")}</Label>
                  <Input
                    id="outgoingCallerId"
                    type="tel"
                    value={outgoingCallerId}
                    onChange={(e) => setOutgoingCallerId(e.target.value)}
                    placeholder={t("label.1234567890")}
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.phone_number_displayed_to_recipients")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dialPrefix">{t("label.dial_prefix")}</Label>
                  <Input
                    id="dialPrefix"
                    type="text"
                    value={dialPrefix}
                    onChange={(e) => setDialPrefix(e.target.value)}
                    placeholder={t("label.9")}
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.prefix_to_dial_before_phone_numbers")}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableCallRecording">{t("label.call_recording")}</Label>
                    <p className="text-sm text-gray-500">
                      {t("label.automatically_record_all_outbound_calls")}
                    </p>
                  </div>
                  <Switch
                    id="enableCallRecording"
                    checked={enableCallRecording}
                    onCheckedChange={setEnableCallRecording}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                {t("label.advanced_dialer_settings")}
              </CardTitle>
              <CardDescription>
                {t("label.fine_tune_your_dialer_performance_and_behavior")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="predictiveRatio">{t("label.predictive_ratio")}</Label>
                  <Input
                    id="predictiveRatio"
                    type="number"
                    min="1.0"
                    max="5.0"
                    step="0.1"
                    value={predictiveRatio}
                    onChange={(e) =>
                      setPredictiveRatio(parseFloat(e.target.value) || 1.0)
                    }
                    disabled={dialerMode !== "Predictive"}
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.calls_to_agents_ratio_for_predictive_dialing")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="voiceDropDelay">
                    {t("label.voice_drop_delay_seconds")}
                  </Label>
                  <Input
                    id="voiceDropDelay"
                    type="number"
                    min="0"
                    max="10"
                    value={voiceDropDelay}
                    onChange={(e) =>
                      setVoiceDropDelay(parseInt(e.target.value) || 0)
                    }
                  />
                  <p className="text-sm text-gray-500">
                    {t("label.delay_before_playing_voice_message")}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableAMD">
                      {t("label.answering_machine_detection")}
                    </Label>
                    <p className="text-sm text-gray-500">
                      {t("label.automatically_detect_answering_machines")}
                    </p>
                  </div>
                  <Switch
                    id="enableAMD"
                    checked={enableAMD}
                    onCheckedChange={setEnableAMD}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {t("label.dialing_schedule")}
              </CardTitle>
              <CardDescription>
                {t("label.configure_when_the_dialer_should_operate")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="workingHoursStart">{t("label.start_time")}</Label>
                  <Input
                    id="workingHoursStart"
                    type="time"
                    value={workingHoursStart}
                    onChange={(e) => setWorkingHoursStart(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workingHoursEnd">{t("label.end_time")}</Label>
                  <Input
                    id="workingHoursEnd"
                    type="time"
                    value={workingHoursEnd}
                    onChange={(e) => setWorkingHoursEnd(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">{t("label.timezone")}</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_timezone")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">{t("label.utc")}</SelectItem>
                      <SelectItem value="America/New_York">
                        {t("label.eastern_time")}
                      </SelectItem>
                      <SelectItem value="America/Chicago">
                        {t("label.central_time")}
                      </SelectItem>
                      <SelectItem value="America/Denver">
                        {t("label.mountain_time")}
                      </SelectItem>
                      <SelectItem value="America/Los_Angeles">
                        {t("label.pacific_time")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {t("label.compliance_settings")}
              </CardTitle>
              <CardDescription>
                {t("label.ensure_compliance_with_regulations_and_best_practices")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableDNC">
                      {t("label.do_not_call_dnc_compliance")}
                    </Label>
                    <p className="text-sm text-gray-500">
                      {t("label.automatically_check_numbers_against_dnc_lists")}
                    </p>
                  </div>
                  <Switch
                    id="enableDNC"
                    checked={enableDNC}
                    onCheckedChange={setEnableDNC}
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  {t("label.compliance_notice")}
                </h4>
                <p className="text-sm text-yellow-700">
                  {t("label.ensure_your_dialing_practices_comply_with_local_regulations")}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4 mt-8">
        <Button variant="outline" onClick={() => window.location.reload()}>
          {t("button.reset")}
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
};

export default DialerSettingsPage;
