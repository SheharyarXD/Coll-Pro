import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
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
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "../contexts/LanguageContext";

interface BackCallsSettingsData {
  dialerMode: string;
  maxConcurrentCalls: number;
  callTimeoutSeconds: number;
  retryAttempts: number;
  outgoingCallerId: string;
  enableCallRecording: boolean;
  dialPrefix: string;
}

const BackCallsSettingPage: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<BackCallsSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { toast } = useToast();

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
        setError(t("message.failed_to_fetch_back_calls_settings"));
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
  const handleSaveBackCallsSettings = async () => {
    
    // Validate required fields
    if (!dialerMode) {
      toast({
        title: t("message.validation_error"),
        description: t("message.please_select_a_dialer_mode"),
        variant: "destructive",
      });
      return;
    }

    if (!outgoingCallerId) {
      toast({
        title: t("message.validation_error"),
        description: t("message.please_enter_an_outgoing_caller_id"),
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Simulate API call to save settings
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Simulate potential error (uncomment to test error handling)
      // if (Math.random() > 0.7) throw new Error('Failed to save settings');

      toast({
        title: t("message.settings_saved"),
        description: t("message.back_calls_settings_have_been_successfully_updated"),
      });
    } catch (error) {
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.failed_to_save_back_calls_settings_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.back_calls_setting")}</CardTitle>
        <CardDescription>{t("label.configure_settings_for_back_calls")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_back_calls_settings")}</p>}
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

            <Button
              onClick={handleSaveBackCallsSettings}
              className="w-full"
              disabled={isSaving}
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? "Saving..." : "Save Back Calls Settings"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BackCallsSettingPage;
