import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  Settings,
  RefreshCw,
  Shield,
  Activity,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { connectUA } from "@/lib/sip";
import { useToast } from "./ui/use-toast";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api";
import { useLanguage } from "../contexts/LanguageContext";

interface SipSettingsData {
  sipProxy: string;
  sipPort: number;
  sipUser: string;
  sipPassword: string;
  registrationStatus: string;
  transport: string;
  codec: string;
}

interface SipSettingsProps {
  onUpdate?: (settings: SipSettingsData) => void;
}

const SipSettings: React.FC<SipSettingsProps> = ({ onUpdate }) => {
  const { t } = useLanguage();
  const authContext = useAuth();
  const { user, settings } = authContext;
  const [sipData, setSipData] = useState<SipSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [testing, setTesting] = useState<boolean>(false);
  const [isModified, setIsModified] = useState<boolean>(false);
  const [previewSipUrl, setPreviewSipUrl] = useState("");

  const [sipSettings, setSipSettings] = useState<SipSettingsData>({
    sipProxy: ``,
    sipPort: 8089,
    sipUser: "",
    sipPassword: "",
    registrationStatus: "Disconnected",
    transport: "UDP",
    codec: "G.711",
  });

  const { toast } = useToast();
  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call for SIP settings
        await new Promise((resolve) => setTimeout(resolve, 500));
        const fetchedSipData = {
          sipProxy: settings?.sipProxy || `wss://connect.proxy.com:{port}/ws`,
          sipPort: settings?.sipPort || 8089,
          sipUser: settings?.sipUser || "sip:{extension}@proxy.com",
          sipPassword: settings?.sipPassword || "********",
          registrationStatus: settings?.registrationStatus || "Registered",
          transport: settings?.transport || "TLS",
          codec: settings?.codec || "G.711",
        };
        setSipData(fetchedSipData);
        setSipSettings(fetchedSipData);
      } catch (err) {
        setError(t("message.failed_to_fetch_sip_settings"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (field: string, value: string | number) => {
    if (field === "sipProxy" && typeof value === "string") {
      setPreviewSipUrl(value.replace("{port}", `${sipSettings.sipPort}`));
    } else if (field === "sipPort" && typeof value === "number") {
      setPreviewSipUrl(sipSettings.sipProxy.replace("{port}", `${value}`));
    }

    setSipSettings((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);
  };

  const handleUpdateSipSettings = async () => {
    
    setLoading(true);
    try {
      if (!sipSettings.sipProxy.includes("{port}")) {
        toast({
          title: t("message.sip_proxy_invalid_url"),
          description: t("message.url_must_be_contain_port_words"),
          variant: "destructive",
        });
        return false;
      }
      if (!sipSettings.sipUser.includes("{extension}")) {
        toast({
          title: t("message.sip_username_invalid"),
          description: t("message.username_must_be_contain_extension_words"),
          variant: "destructive",
        });
        return false;
      }
      // if (onUpdate) {
      //   onUpdate(sipSettings);
      // }
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.BULK_UPDATE_BUSINESS_SETTING,
        sipSettings,
      );
      if (response.success) {
        setIsModified(false);
        // Show success feedback
        toast({
          title: t("message.sip_setting_updated"),
          description: response.message,
        });
      }
    } catch (error: any) {
      toast({
        title: t("message.something_wrong"),
        description:
          error?.message || "Failed to update SIP settings. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    
    setTesting(true);
    try {
      // Simulate connection test
      await new Promise((resolve) => setTimeout(resolve, 2000));
      connectUA(
        authContext,
        (status) => {
          
          if (status === "connected") {
            alert("Connection test successful!");
            setSipSettings((prev) => ({
              ...prev,
              registrationStatus: "Registered",
            }));
          } else {
            alert("Connection test failed!");
            setSipSettings((prev) => ({
              ...prev,
              registrationStatus: "Connection Failed",
            }));
          }
          setTesting(false);
        },
        (stream) => {},
      );

      // alert('Connection test successful!');
    } catch (error) {
      alert("Connection test failed. Please check your settings.");
      setTesting(false);
    } finally {
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Registered":
        return "bg-green-100 text-green-800";
      case "Disconnected":
        return "bg-gray-100 text-gray-800";
      case "Connection Failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Registered":
        return <CheckCircle className="h-4 w-4" />;
      case "Disconnected":
        return <XCircle className="h-4 w-4" />;
      case "Connection Failed":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>{t("label.loading_sip_settings")}</span>
      </div>
    );

  if (error)
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <Phone className="h-6 w-6" />
            <span>{t("label.sip_settings")}</span>
          </h2>
          <p className="text-gray-600">
            {t("label.configure_sip_telephony_connection_and_audio_settings")}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getStatusColor(sipSettings.registrationStatus)}>
            {getStatusIcon(sipSettings.registrationStatus)}
            <span className="ml-1">{sipSettings.registrationStatus}</span>
          </Badge>
        </div>
      </div>

      {/* SIP Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>{t("label.sip_connection_settings")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="sipProxy">{t("label.sip_proxy_server")}</Label>
              <Input
                type="text"
                id="sipProxy"
                value={sipSettings.sipProxy}
                onChange={(e) => handleInputChange("sipProxy", e.target.value)}
                placeholder={t("label.sip_example_com")}
              />
              <p className="text-sm text-gray-500">{previewSipUrl}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sipPort">{t("label.sip_port")}</Label>
              <Input
                id="sipPort"
                type="number"
                value={sipSettings.sipPort}
                onChange={(e) =>
                  handleInputChange("sipPort", Number(e.target.value))
                }
                placeholder={t("label.5060")}
                min="1"
                max="65535"
              />
              <p className="text-sm text-gray-500">
                {t("label.default_5060_udp_tcp_5061_tls")}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="sipUsername">{t("label.username")}</Label>
              <Input
                id="sipUsername"
                value={sipSettings.sipUser}
                onChange={(e) => handleInputChange("sipUser", e.target.value)}
                placeholder={t("label.enter_sip_username")}
              />
              <p className="text-sm text-gray-500">{t("label.your_sip_account_username")}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sipPassword">{t("label.password")}</Label>
              <Input
                id="sipPassword"
                type="password"
                value={sipSettings.sipPassword}
                onChange={(e) =>
                  handleInputChange("sipPassword", e.target.value)
                }
                placeholder={t("label.enter_sip_password")}
              />
              <p className="text-sm text-gray-500">{t("label.your_sip_account_password")}</p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="sipTransport">{t("label.transport_protocol")}</Label>
              <Select
                value={sipSettings.transport}
                onValueChange={(value) => handleInputChange("transport", value)}
              >
                <SelectTrigger id="sipTransport">
                  <SelectValue placeholder={t("label.select_transport")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UDP">
                    <div>
                      <div className="font-medium">{t("label.udp")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.user_datagram_protocol")}
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="TCP">
                    <div>
                      <div className="font-medium">{t("label.tcp")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.transmission_control_protocol")}
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="TLS">
                    <div>
                      <div className="font-medium">{t("label.tls")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.transport_layer_security")}
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sipCodec">{t("label.audio_codec")}</Label>
              <Select
                value={sipSettings.codec}
                onValueChange={(value) => handleInputChange("codec", value)}
              >
                <SelectTrigger id="sipCodec">
                  <SelectValue placeholder={t("label.select_codec")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="G.711">
                    <div>
                      <div className="font-medium">{t("label.g_711_pcmu_pcma")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.64_kbps_widely_supported")}
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="G.722">
                    <div>
                      <div className="font-medium">{t("label.g_722")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.64_kbps_wideband_audio")}
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="G.729">
                    <div>
                      <div className="font-medium">{t("label.g_729")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.8_kbps_compressed")}
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="Opus">
                    <div>
                      <div className="font-medium">{t("label.opus")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.variable_bitrate_modern_codec")}
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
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
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={handleTestConnection}
                disabled={testing || loading}
              >
                {testing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Activity className="h-4 w-4 mr-2" />
                )}
                {t("button.test_connection")}
              </Button>
              <Button
                onClick={handleUpdateSipSettings}
                disabled={loading || !isModified}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Settings className="h-4 w-4 mr-2" />
                )}
                {t("button.update_settings")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SIP Status & Statistics Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>{t("label.connection_status_and_statistics")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Phone className="h-5 w-5 text-blue-600" />
                <p className="text-2xl font-bold text-blue-600">{t("message.active")}</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.connection_status")}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Activity className="h-5 w-5 text-green-600" />
                <p className="text-2xl font-bold text-green-600">{t("label.24ms")}</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.average_latency")}</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <CheckCircle className="h-5 w-5 text-purple-600" />
                <p className="text-2xl font-bold text-purple-600">99.8%</p>
              </div>
              <p className="text-sm text-gray-600">{t("label.uptime")}</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Settings className="h-5 w-5 text-orange-600" />
                <p className="text-2xl font-bold text-orange-600">
                  {sipSettings.codec}
                </p>
              </div>
              <p className="text-sm text-gray-600">{t("label.active_codec")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SipSettings;
