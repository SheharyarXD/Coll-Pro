import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import { useLanguage } from "../contexts/LanguageContext";

interface DialerSettingsData {
  dialerMode: string;
  maxConcurrentCalls: number;
  callTimeoutSeconds: number;
  retryAttempts: number;
  outgoingCallerId: string;
  enableCallRecording: boolean;
  dialPrefix: string;
}

const DialerSettings: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<DialerSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const [dialerMode, setDialerMode] = useState<string>("");
  const [maxConcurrentCalls, setMaxConcurrentCalls] = useState<number>(1);
  const [callTimeoutSeconds, setCallTimeoutSeconds] = useState<number>(30);
  const [retryAttempts, setRetryAttempts] = useState<number>(3);
  const [outgoingCallerId, setOutgoingCallerId] = useState<string>("");
  const [enableCallRecording, setEnableCallRecording] =
    useState<boolean>(false);
  const [dialPrefix, setDialPrefix] = useState<string>("");

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({
          dialerMode: "Manual Dial",
          maxConcurrentCalls: 1,
          callTimeoutSeconds: 30,
          retryAttempts: 3,
          outgoingCallerId: "+1234567890",
          enableCallRecording: true,
          dialPrefix: "9",
        });
      } catch (err) {
        setError(t("message.failed_to_fetch_dialer_settings"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (data) {
      setDialerMode(data.dialerMode);
      setMaxConcurrentCalls(data.maxConcurrentCalls);
      setCallTimeoutSeconds(data.callTimeoutSeconds);
      setRetryAttempts(data.retryAttempts);
      setOutgoingCallerId(data.outgoingCallerId);
      setEnableCallRecording(data.enableCallRecording);
      setDialPrefix(data.dialPrefix);
    }
  }, [data]);

  const handleSaveDialerSettings = () => {
    console.log("Saving Dialer Settings:", {
      dialerMode,
      maxConcurrentCalls,
      callTimeoutSeconds,
      retryAttempts,
      outgoingCallerId,
      enableCallRecording,
      dialPrefix,
    });
    // Simulate API call to save settings
    // In a real application, you would send this data to your backend
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.dialer_settings")}</CardTitle>
        <CardDescription>{t("label.configure_general_dialer_settings")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_dialer_settings")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-6">
            {/* Dialer Mode */}
            <div>
              <Label htmlFor="dialerMode">{t("label.dialer_mode")}</Label>
              <Select value={dialerMode} onValueChange={setDialerMode}>
                <SelectTrigger id="dialerMode" className="w-full">
                  <SelectValue placeholder={t("label.select_dialer_mode")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual Dial">{t("label.manual_dial")}</SelectItem>
                  <SelectItem value="Predictive">{t("label.predictive")}</SelectItem>
                  <SelectItem value="Progressive">{t("label.progressive")}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500 mt-1">
                {t("label.choose_the_mode_of_operation_for_the_dialer")}
              </p>
            </div>

            {/* Max Concurrent Calls */}
            <div>
              <Label htmlFor="maxConcurrentCalls">{t("label.max_concurrent_calls")}</Label>
              <Input
                id="maxConcurrentCalls"
                type="number"
                value={maxConcurrentCalls}
                onChange={(e) => setMaxConcurrentCalls(Number(e.target.value))}
                placeholder={t("label.e_g_1")}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("label.maximum_number_of_calls_the_dialer_can_handle_simultaneously")}
              </p>
            </div>

            {/* Call Timeout (seconds) */}
            <div>
              <Label htmlFor="callTimeoutSeconds">{t("label.call_timeout_seconds")}</Label>
              <Input
                id="callTimeoutSeconds"
                type="number"
                value={callTimeoutSeconds}
                onChange={(e) => setCallTimeoutSeconds(Number(e.target.value))}
                placeholder={t("label.e_g_30")}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("label.time_to_wait_for_a_call_to_connect_before_timing_out")}
              </p>
            </div>

            {/* Retry Attempts */}
            <div>
              <Label htmlFor="retryAttempts">{t("label.retry_attempts")}</Label>
              <Input
                id="retryAttempts"
                type="number"
                value={retryAttempts}
                onChange={(e) => setRetryAttempts(Number(e.target.value))}
                placeholder={t("label.e_g_3")}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("label.number_of_times_to_retry_a_failed_call")}
              </p>
            </div>

            {/* Outgoing Caller ID */}
            <div>
              <Label htmlFor="outgoingCallerId">{t("label.outgoing_caller_id")}</Label>
              <Input
                id="outgoingCallerId"
                value={outgoingCallerId}
                onChange={(e) => setOutgoingCallerId(e.target.value)}
                placeholder={t("label.e_g_1234567890")}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("label.the_phone_number_displayed_to_the_recipient")}
              </p>
            </div>

            {/* Enable Call Recording */}
            <div className="flex items-center justify-between">
              <Label htmlFor="enableCallRecording">{t("label.enable_call_recording")}</Label>
              <Switch
                id="enableCallRecording"
                checked={enableCallRecording}
                onCheckedChange={setEnableCallRecording}
              />
            </div>

            {/* Dial Prefix */}
            <div>
              <Label htmlFor="dialPrefix">{t("label.dial_prefix")}</Label>
              <Input
                id="dialPrefix"
                value={dialPrefix}
                onChange={(e) => setDialPrefix(e.target.value)}
                placeholder={t("label.e_g_9")}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("label.prefix_to_add_before_dialing_a_number_e_g_for_external_lines")}
              </p>
            </div>

            {/* Upgrade Call Features */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>{t("label.upgrade_call_features")}</CardTitle>
                <CardDescription>
                  {t("label.unlock_advanced_call_features_by_upgrading_your_plan")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  {t("label.explore_our_premium_plans_to_get_access_to_more_concurrent_c")}
                </p>
                <Button onClick={() => navigate("/upgrade")} className="w-full">
                  {t("button.upgrade_now")}
                </Button>
              </CardContent>
            </Card>

            <Button onClick={handleSaveDialerSettings} className="w-full mt-6">
              {t("button.save_dialer_settings")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DialerSettings;
