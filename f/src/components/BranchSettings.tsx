import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Plus,
  X,
  MapPin,
  Building,
  Users,
  Phone,
  Mail,
  Settings,
  ChevronDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Activity,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { SystemSettingsData } from "@/types/system-settings";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api.ts";
import { Branch } from "@/Interfaces/Branch.interface.ts";
import { useLanguage } from "../contexts/LanguageContext";

interface BranchSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: (prev: any) => any) => void;
}

const BranchSettings: React.FC<BranchSettingsProps> = ({
  data,
  onDataChange,
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [branches, setBranches] = useState<Branch[]>(
    data?.branchSettings?.branches || [],
  );

  const [newBranch, setNewBranch] = useState<Partial<Branch>>({
    name: "",
    code: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
    phone: "",
    email: "",
    manager: "",
    timezone: "America/New_York",
    isActive: true,
    isDefault: false,
    description: "",
    sipSettings: {
      sipProxy: "",
      sipPort: 5060,
      username: "",
      password: "",
      registrationStatus: "Disconnected",
      transport: "UDP",
      codec: "G.711",
      enabled: false,
    },
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedSipSettings, setExpandedSipSettings] = useState<string[]>([]);

  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Phoenix",
    "Europe/London",
    "Europe/Paris",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Australia/Sydney",
  ];

  const transportOptions = ["UDP", "TCP", "TLS"];
  const codecOptions = ["G.711", "G.722", "G.729", "Opus"];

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

  const toggleSipExpansion = (branchId: number) => {
    setExpandedSipSettings((prev) =>
      prev && prev.includes(String(branchId))
        ? prev.filter((id) => id !== String(branchId))
        : [...prev, String(branchId)],
    );
  };

  const handleAddBranch = async () => {
    
    if (!newBranch.name || !newBranch.code) {
      toast({
        title: t("message.validation_error"),
        description: t("message.branch_name_and_code_are_required"),
        variant: "destructive",
      });
      return;
    }

    // Check for duplicate codes
    if (branches.some((branch) => branch.code === newBranch.code)) {
      toast({
        title: t("message.validation_error"),
        description: t("message.branch_code_must_be_unique"),
        variant: "destructive",
      });
      return;
    }
    const response: ApiResponse = await apiClient.post(
      API_ENDPOINTS.BRANCH,
      newBranch,
    );
    if (!response.success) {
      toast({
        title: t("message.error_adding_branch"),
        description:
          response.message || "An error occurred while adding the branch.",
        variant: "destructive",
      });
    }
    const branch = response.data;
    setBranches([...branches, response.data]);
    setNewBranch({
      name: "",
      code: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "United States",
      phone: "",
      email: "",
      manager: "",
      timezone: "America/New_York",
      isActive: true,
      isDefault: false,
      description: "",
      sipSettings: {
        sipProxy: "",
        sipPort: 5060,
        username: "",
        password: "",
        registrationStatus: "Disconnected",
        transport: "UDP",
        codec: "G.711",
        enabled: false,
      },
    });
    setShowAddForm(false);

    toast({
      title: t("message.branch_added"),
      description: `Branch "${branch.name}" has been added successfully.`,
    });
  };

  const handleDeleteBranch = (branchId: number) => {
    
    const branch = branches.find((b) => b.id === branchId);
    if (branch?.isDefault) {
      toast({
        title: t("message.cannot_delete"),
        description: t("message.cannot_delete_the_default_branch"),
        variant: "destructive",
      });
      return;
    }

    setBranches(branches.filter((b) => b.id !== branchId));
    toast({
      title: t("message.branch_deleted"),
      description: t("message.branch_has_been_deleted_successfully"),
    });
  };

  const handleSetDefault = (branchId: number) => {
    
    setBranches(
      branches.map((branch) => ({
        ...branch,
        isDefault: branch.id === branchId,
      })),
    );

    toast({
      title: t("message.default_branch_updated"),
      description: t("message.default_branch_has_been_updated_successfully"),
    });
  };

  const handleToggleActive = (branchId: number) => {
    setBranches(
      branches.map((branch) =>
        branch.id === branchId
          ? { ...branch, isActive: !branch.isActive }
          : branch,
      ),
    );
  };

  const handleSipSettingChange = (
    branchId: number,
    field: string,
    value: string | number | boolean,
  ) => {
    setBranches(
      branches.map((branch) =>
        branch.id === branchId
          ? {
              ...branch,
              sipSettings: {
                ...branch.sipSettings!,
                [field]: value,
              },
            }
          : branch,
      ),
    );
  };

  const handleNewBranchSipChange = (
    field: string,
    value: string | number | boolean,
  ) => {
    setNewBranch((prev) => ({
      ...prev,
      sipSettings: {
        ...prev.sipSettings!,
        [field]: value,
      },
    }));
  };

  const handleTestSipConnection = async (branchId: number) => {
    
    const branch = branches.find((b) => b.id === branchId);
    if (!branch?.sipSettings) return;

    // Update status to testing
    handleSipSettingChange(branchId, "registrationStatus", "Testing...");

    try {
      // Simulate connection test
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Simulate success/failure based on whether proxy is set
      const success =
        branch.sipSettings.sipProxy && branch.sipSettings.username;
      handleSipSettingChange(
        branchId,
        "registrationStatus",
        success ? "Registered" : "Connection Failed",
      );

      toast({
        title: success ? "Connection Successful" : "Connection Failed",
        description: success
          ? `SIP connection established for ${branch.name}`
          : "Please check your SIP settings and try again.",
        variant: success ? "default" : "destructive",
      });
    } catch (error) {
      handleSipSettingChange(
        branchId,
        "registrationStatus",
        "Connection Failed",
      );
      toast({
        title: t("message.connection_error"),
        description: t("message.failed_to_test_sip_connection"),
        variant: "destructive",
      });
    }
  };
  const handleBranchSetting = (key: string, value: any) => {
    const response = apiClient.patch(
      `${API_ENDPOINTS.BUSINESS_SETTING}/${key}`,
      { value },
    );
    onDataChange((prev) => ({
      ...prev,
      branchSettings: {
        ...prev.branchSettings,
        [key]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                {t("label.branch_management")}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t("label.manage_company_branches_and_locations_for_user_assignment")}
              </p>
            </div>
            <Button onClick={() => setShowAddForm(!showAddForm)}>
              <Plus className="h-4 w-4 mr-2" />
              {t("button.add_branch")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Add Branch Form */}
          {showAddForm && (
            <Card className="mb-6 border-dashed">
              <CardHeader>
                <CardTitle className="text-lg">{t("label.add_new_branch")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch-name">{t("label.branch_name")}</Label>
                    <Input
                      id="branch-name"
                      value={newBranch.name || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, name: e.target.value })
                      }
                      placeholder={t("label.enter_branch_name")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch-code">{t("label.branch_code")}</Label>
                    <Input
                      id="branch-code"
                      value={newBranch.code || ""}
                      onChange={(e) =>
                        setNewBranch({
                          ...newBranch,
                          code: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder={t("label.enter_branch_code_e_g_nyc_la")}
                      maxLength={10}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch-address">{t("label.address")}</Label>
                  <Input
                    id="branch-address"
                    value={newBranch.address || ""}
                    onChange={(e) =>
                      setNewBranch({ ...newBranch, address: e.target.value })
                    }
                    placeholder={t("label.enter_street_address")}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch-city">{t("label.city")}</Label>
                    <Input
                      id="branch-city"
                      value={newBranch.city || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, city: e.target.value })
                      }
                      placeholder={t("label.enter_city")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch-state">{t("label.state")}</Label>
                    <Input
                      id="branch-state"
                      value={newBranch.state || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, state: e.target.value })
                      }
                      placeholder={t("label.enter_state")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch-zip">{t("label.zip_code")}</Label>
                    <Input
                      id="branch-zip"
                      value={newBranch.zipCode || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, zipCode: e.target.value })
                      }
                      placeholder={t("label.enter_zip_code")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch-phone">{t("label.phone")}</Label>
                    <Input
                      id="branch-phone"
                      value={newBranch.phone || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, phone: e.target.value })
                      }
                      placeholder={t("label.hard_collection_dialogs_case_details_placeholders_phone")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch-email">{t("label.email")}</Label>
                    <Input
                      id="branch-email"
                      type="email"
                      value={newBranch.email || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, email: e.target.value })
                      }
                      placeholder={t("label.hard_collection_dialogs_case_details_placeholders_email")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch-manager">{t("label.manager")}</Label>
                    <Input
                      id="branch-manager"
                      value={newBranch.manager || ""}
                      onChange={(e) =>
                        setNewBranch({ ...newBranch, manager: e.target.value })
                      }
                      placeholder={t("label.enter_manager_name")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch-timezone">{t("label.timezone")}</Label>
                    <Select
                      value={newBranch.timezone || "America/New_York"}
                      onValueChange={(value) =>
                        setNewBranch({ ...newBranch, timezone: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timezones.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch-description">{t("label.description")}</Label>
                  <Textarea
                    id="branch-description"
                    value={newBranch.description || ""}
                    onChange={(e) =>
                      setNewBranch({
                        ...newBranch,
                        description: e.target.value,
                      })
                    }
                    placeholder={t("label.enter_branch_description_optional")}
                    rows={3}
                  />
                </div>

                <Separator />

                {/* SIP Configuration Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-semibold flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        {t("button.sip_trunk_configuration")}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {t("label.configure_sip_telephony_settings_for_this_branch")}
                      </p>
                    </div>
                    <Switch
                      checked={newBranch.sipSettings?.enabled ?? false}
                      onCheckedChange={(checked) =>
                        handleNewBranchSipChange("enabled", checked)
                      }
                    />
                  </div>

                  {newBranch.sipSettings?.enabled && (
                    <div className="space-y-4 pl-6 border-l-2 border-blue-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-proxy">
                            {t("label.sip_proxy_server")}
                          </Label>
                          <Input
                            id="new-sip-proxy"
                            value={newBranch.sipSettings?.sipProxy || ""}
                            onChange={(e) =>
                              handleNewBranchSipChange(
                                "sipProxy",
                                e.target.value,
                              )
                            }
                            placeholder={t("label.sip_example_com")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-port">{t("label.sip_port")}</Label>
                          <Input
                            id="new-sip-port"
                            type="number"
                            value={newBranch.sipSettings?.sipPort || 5060}
                            onChange={(e) =>
                              handleNewBranchSipChange(
                                "sipPort",
                                Number(e.target.value),
                              )
                            }
                            placeholder={t("label.5060")}
                            min="1"
                            max="65535"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-username">{t("label.username")}</Label>
                          <Input
                            id="new-sip-username"
                            value={newBranch.sipSettings?.username || ""}
                            onChange={(e) =>
                              handleNewBranchSipChange(
                                "username",
                                e.target.value,
                              )
                            }
                            placeholder={t("label.enter_sip_username")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-password">{t("label.password")}</Label>
                          <Input
                            id="new-sip-password"
                            type="password"
                            value={newBranch.sipSettings?.password || ""}
                            onChange={(e) =>
                              handleNewBranchSipChange(
                                "password",
                                e.target.value,
                              )
                            }
                            placeholder={t("label.enter_sip_password")}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-transport">
                            {t("label.transport_protocol")}
                          </Label>
                          <Select
                            value={newBranch.sipSettings?.transport || "UDP"}
                            onValueChange={(value) =>
                              handleNewBranchSipChange("transport", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {transportOptions.map((transport) => (
                                <SelectItem key={transport} value={transport}>
                                  {transport}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="new-sip-codec">{t("label.audio_codec")}</Label>
                          <Select
                            value={newBranch.sipSettings?.codec || "G.711"}
                            onValueChange={(value) =>
                              handleNewBranchSipChange("codec", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {codecOptions.map((codec) => (
                                <SelectItem key={codec} value={codec}>
                                  {codec}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex items-center space-x-2">
                  <Switch
                    id="branch-active"
                    checked={newBranch.isActive ?? true}
                    onCheckedChange={(checked) =>
                      setNewBranch({ ...newBranch, isActive: checked })
                    }
                  />
                  <Label htmlFor="branch-active">{t("message.active")}</Label>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleAddBranch}>{t("button.add_branch")}</Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddForm(false)}
                  >
                    {t("button.cancel")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Branches List */}
          <div className="space-y-4">
            {branches.map((branch) => (
              <Card
                key={branch.id}
                className={`${!branch.isActive ? "opacity-60" : ""}`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{branch.name}</h3>
                        <Badge variant="outline">{branch.code}</Badge>
                        {branch.isDefault && (
                          <Badge variant="default">{t("label.default")}</Badge>
                        )}
                        {!branch.isActive && (
                          <Badge variant="secondary">{t("label.inactive")}</Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div className="space-y-1">
                          {branch.address && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              <span>{branch.address}</span>
                            </div>
                          )}
                          {(branch.city || branch.state || branch.zipCode) && (
                            <div className="ml-6">
                              {[branch.city, branch.state, branch.zipCode]
                                .filter(Boolean)
                                .join(", ")}
                            </div>
                          )}
                          {branch.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              <span>{branch.phone}</span>
                            </div>
                          )}
                          {branch.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4" />
                              <span>{branch.email}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          {branch.manager && (
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              <span>{t("label.manager")} {branch.manager}</span>
                            </div>
                          )}
                          <div>{t("label.timezone")} {branch.timezone}</div>
                          {branch.description && (
                            <div className="mt-2 text-xs">
                              {branch.description}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* SIP Configuration Section */}
                      {branch.sipSettings && (
                        <div className="mt-4 pt-4 border-t">
                          <Collapsible
                            open={expandedSipSettings.includes(
                              String(branch.id),
                            )}
                            onOpenChange={() => toggleSipExpansion(branch.id)}
                          >
                            <CollapsibleTrigger asChild>
                              <Button
                                variant="ghost"
                                className="w-full justify-between p-0 h-auto"
                              >
                                <div className="flex items-center gap-2">
                                  <Settings className="h-4 w-4" />
                                  <span className="font-medium">
                                    {t("button.sip_trunk_configuration")}
                                  </span>
                                  {branch.sipSettings.enabled && (
                                    <Badge
                                      className={getStatusColor(
                                        branch.sipSettings.registrationStatus,
                                      )}
                                    >
                                      {getStatusIcon(
                                        branch.sipSettings.registrationStatus,
                                      )}
                                      <span className="ml-1">
                                        {branch.sipSettings.registrationStatus}
                                      </span>
                                    </Badge>
                                  )}
                                </div>
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform ${expandedSipSettings.includes(String(branch.id)) ? "rotate-180" : ""}`}
                                />
                              </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-4 mt-4">
                              <div className="flex items-center justify-between">
                                <Label>{t("label.enable_sip_trunk")}</Label>
                                <Switch
                                  checked={branch.sipSettings.enabled}
                                  onCheckedChange={(checked) =>
                                    handleSipSettingChange(
                                      branch.id,
                                      "enabled",
                                      checked,
                                    )
                                  }
                                />
                              </div>

                              {branch.sipSettings.enabled && (
                                <div className="space-y-4 pl-4 border-l-2 border-blue-200">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label>{t("label.sip_proxy_server_uedtk5")}</Label>
                                      <Input
                                        value={branch.sipSettings.sipProxy}
                                        onChange={(e) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "sipProxy",
                                            e.target.value,
                                          )
                                        }
                                        placeholder={t("label.sip_example_com")}
                                        className="text-sm"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>{t("label.sip_port")}</Label>
                                      <Input
                                        type="number"
                                        value={branch.sipSettings.sipPort}
                                        onChange={(e) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "sipPort",
                                            Number(e.target.value),
                                          )
                                        }
                                        placeholder={t("label.5060")}
                                        min="1"
                                        max="65535"
                                        className="text-sm"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label>{t("label.username_3bpm2y")}</Label>
                                      <Input
                                        value={branch.sipSettings.username}
                                        onChange={(e) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "username",
                                            e.target.value,
                                          )
                                        }
                                        placeholder={t("label.enter_sip_username")}
                                        className="text-sm"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>{t("label.password_l71ry3")}</Label>
                                      <Input
                                        type="password"
                                        value={branch.sipSettings.password}
                                        onChange={(e) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "password",
                                            e.target.value,
                                          )
                                        }
                                        placeholder={t("label.enter_sip_password")}
                                        className="text-sm"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label>{t("label.transport_protocol")}</Label>
                                      <Select
                                        value={branch.sipSettings.transport}
                                        onValueChange={(value) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "transport",
                                            value,
                                          )
                                        }
                                      >
                                        <SelectTrigger className="text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {transportOptions.map((transport) => (
                                            <SelectItem
                                              key={transport}
                                              value={transport}
                                            >
                                              {transport}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-2">
                                      <Label>{t("label.audio_codec")}</Label>
                                      <Select
                                        value={branch.sipSettings.codec}
                                        onValueChange={(value) =>
                                          handleSipSettingChange(
                                            branch.id,
                                            "codec",
                                            value,
                                          )
                                        }
                                      >
                                        <SelectTrigger className="text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {codecOptions.map((codec) => (
                                            <SelectItem
                                              key={codec}
                                              value={codec}
                                            >
                                              {codec}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>

                                  <div className="flex justify-end gap-2 pt-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        handleTestSipConnection(branch.id)
                                      }
                                      disabled={
                                        branch.sipSettings
                                          .registrationStatus === "Testing..."
                                      }
                                    >
                                      {branch.sipSettings.registrationStatus ===
                                      "Testing..." ? (
                                        <Activity className="h-4 w-4 mr-2 animate-spin" />
                                      ) : (
                                        <Activity className="h-4 w-4 mr-2" />
                                      )}
                                      {t("button.test_connection")}
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </CollapsibleContent>
                          </Collapsible>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Switch
                        checked={branch.isActive}
                        onCheckedChange={() => handleToggleActive(branch.id)}
                      />
                      {!branch.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSetDefault(branch.id)}
                        >
                          {t("button.set_default")}
                        </Button>
                      )}
                      {!branch.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteBranch(branch.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {branches.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t("label.no_branches_configured_yet")}</p>
              <p className="text-sm">{t("label.add_your_first_branch_to_get_started")}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("label.branch_usage_settings")}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("label.configure_how_branches_are_used_when_creating_new_users")}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-assign-branch">
                {t("label.auto_assign_default_branch")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("label.automatically_assign_new_users_to_the_default_branch")}
              </p>
            </div>
            <Switch
              id="auto-assign-branch"
              onCheckedChange={(checked) =>
                handleBranchSetting("autoAssignDefault", checked)
              }
              checked={data?.branchSettings?.autoAssignDefault}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="require-branch">{t("label.require_branch_selection")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("label.make_branch_selection_mandatory_when_creating_users")}
              </p>
            </div>
            <Switch
              id="require-branch"
              onCheckedChange={(checked) =>
                handleBranchSetting("requireBranchSelection", checked)
              }
              checked={data?.branchSettings?.requireBranchSelection}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="show-branch-in-user-list">
                {t("label.show_branch_in_user_list")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("label.display_branch_information_in_the_users_management_table")}
              </p>
            </div>
            <Switch
              id="show-branch-in-user-list"
              onCheckedChange={(checked) =>
                handleBranchSetting("showBranchInUserList", checked)
              }
              checked={data?.branchSettings?.showBranchInUserList}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BranchSettings;
