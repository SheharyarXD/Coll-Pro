import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import { ApiResponse } from "@/types/api";
import { CrmModule, StatusCode, SystemSettingsData } from "@/types/system-settings";
import { ChevronDown, Edit, Save, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "./ui/use-toast";

interface StatusSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

type RecycleStatus = "ALL" | "NA" | "BUSY";

const StatusSettings: React.FC<StatusSettingsProps> = ({
  data,
  onDataChange,
}) => {
  const [actionStatusCode, setActionStatusCode] = useState("");
  const [actionDescription, setActionDescription] = useState("");
  const [typeOfClientAllow, setTypeOfClientAllow] = useState<string[]>([
    "Type 1",
  ]);
  const [colorStatus, setColorStatus] = useState("#000000");
  const [flag, setFlag] = useState("ALL");
  const [selectedStatusIds, setSelectedStatusIds] = useState<number[]>([]);
  const [editingStatus, setEditingStatus] = useState<StatusCode | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [modules, setModules] = useState<CrmModule[]>([]);
  const [selectedModuleIds, setSelectedModuleIds] = useState<number[]>([]);

  const { t } = useLanguage();

  const clientTypes = ["Type 1", "Type 2", "Type 3"];

  // Fetch modules on component mount
  useEffect(() => {
    
    const fetchModules = async () => {
      
      try {
        const response = await apiClient.get<CrmModule[]>(API_ENDPOINTS.MODULES);
        if (response.success && response.data) {
          setModules(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error) {
        console.error('Failed to fetch modules:', error);
        toast({
          title: t("message.error"),
          description: t("message.failed_to_load_modules"),
          variant: "destructive",
        });
      }
    };
    fetchModules();
  }, []);

  const handleClientTypeToggle = (type: string, checked: boolean) => {
    if (checked) {
      setTypeOfClientAllow((prev) => [...prev, type]);
    } else {
      setTypeOfClientAllow((prev) => prev.filter((t) => t !== type));
    }
  };

  const handleModuleToggle = (moduleId: number, checked: boolean) => {
    if (checked) {
      setSelectedModuleIds((prev) => [...prev, moduleId]);
    } else {
      setSelectedModuleIds((prev) => prev.filter((id) => id !== moduleId));
    }
  };

  const handleCreate = async () => {
    
    if (!actionStatusCode.trim() || !actionDescription.trim()) {
      toast({
        title: t("message.warning"),
        description: t("message.please_fill_in_both_status_code_and_description_fields"),
        variant: "destructive",
      });
      return;
    }

    if (selectedModuleIds.length === 0) {
      toast({
        title: t("message.warning"),
        description: t("message.please_select_at_least_one_module"),
        variant: "destructive",
      });
      return;
    }

    // Check if status code already exists
    const existingStatus = data.statusCodes.find(
      (status) => status.code === actionStatusCode,
    );
    if (existingStatus) {
      toast({
        title: t("message.warning"),
        description: t("message.status_code_already_exists_please_use_a_different_code"),
        variant: "destructive",
      });
      return;
    }

    const newStatusCode: StatusCode = {
      code: actionStatusCode,
      description: actionDescription,
      flag: flag,
      typeOfUserAllow: typeOfClientAllow,
      colorStatus: colorStatus,
      moduleIds: selectedModuleIds,
    };
    const response: ApiResponse = await apiClient.post(
      `${API_ENDPOINTS.STATUS}`,
      newStatusCode,
    );
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }
    const updatedData = {
      ...data,
      statusCodes: [...data.statusCodes, response.data],
    };

    onDataChange(updatedData);

    // Clear the form fields after creation
    setActionStatusCode("");
    setActionDescription("");
    setTypeOfClientAllow(["Type 1"]);
    setColorStatus("#000000");
    setFlag("ALL");
    setSelectedModuleIds([]);
  };

  const handleDelete = async () => {
    
    if (selectedStatusIds.length === 0) {
      toast({
        title: t("message.warning"),
        description: t("message.please_select_at_least_one_status_code_to_delete"),
        variant: "destructive",
      });
      return;
    }

    try {
      // Run all deletes (will return fulfilled or rejected results)
      const results = await Promise.allSettled(
        selectedStatusIds.map((id) =>
          apiClient.delete(`${API_ENDPOINTS.STATUS}/${id}`),
        ),
      );

      const successfulIds: number[] = [];
      const failedMessages: string[] = [];

      results.forEach((result, index) => {
        const id = selectedStatusIds[index];

        if (result.status === "fulfilled" && result.value.success) {
          successfulIds.push(id);
        } else if (result.status === "fulfilled" && !result.value.success) {
          failedMessages.push(result?.value?.message || "Something wrong!");
        } else if (result.status === "rejected") {
          failedMessages.push(
            result.reason?.message || `Delete failed for ID ${id}`,
          );
        }
      });

      // Remove only successful deletes
      const updatedStatusCodes = data.statusCodes.filter(
        (status) => !successfulIds.includes(status?.id as number),
      );

      const updatedData = {
        ...data,
        statusCodes: updatedStatusCodes,
      };

      onDataChange(updatedData);
      setSelectedStatusIds([]);

      if (failedMessages.length > 0) {
        toast({
          title: t("message.some_deletions_failed"),
          description: failedMessages.join(", "),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("button.agent_tracker_success"),
          description: t("message.all_selected_statuses_deleted_successfully"),
        });
      }
    } catch (error: any) {
      toast({
        title: t("message.unexpected_error"),
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    
    const dataStr = JSON.stringify(data.statusCodes, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

    const exportFileDefaultName = "status_codes.json";

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const handleSelectStatusCode = (id: number, checked: boolean) => {
    setSelectedStatusIds((prev) => {
      if (checked) {
        // Avoid duplicates
        return prev.includes(id) ? prev : [...prev, id];
      } else {
        return prev.filter((oldId) => oldId !== id);
      }
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStatusIds(data.statusCodes.map((status) => status?.id || 0));
    } else {
      setSelectedStatusIds([]);
    }
  };

  const handleEdit = (statusCode: StatusCode) => {
    setActionStatusCode(statusCode.code);
    setActionDescription(statusCode.description);
    // Handle both string and array formats for backward compatibility
    if (Array.isArray(statusCode.typeOfUserAllow)) {
      setTypeOfClientAllow(statusCode.typeOfUserAllow);
    } else {
      setTypeOfClientAllow(
        statusCode.typeOfUserAllow ? [statusCode.typeOfUserAllow] : ["Type 1"],
      );
    }
    setColorStatus(statusCode.colorStatus || "#000000");
    setFlag(statusCode.flag);
    // Set module IDs from either moduleIds or modules array
    if (statusCode.moduleIds) {
      setSelectedModuleIds(statusCode.moduleIds);
    } else if (statusCode.modules) {
      setSelectedModuleIds(statusCode.modules.map(m => m.id));
    } else {
      setSelectedModuleIds([]);
    }
    setEditingStatus(statusCode);
    setIsEditMode(true);
  };

  const handleUpdate = async () => {
    
    if (!actionStatusCode.trim() || !actionDescription.trim()) {
      toast({
        title: t("message.warning"),
        description: t("message.please_fill_in_both_status_code_and_description_fields"),
        variant: "destructive",
      });
      return;
    }

    if (selectedModuleIds.length === 0) {
      toast({
        title: t("message.warning"),
        description: t("message.please_select_at_least_one_module"),
        variant: "destructive",
      });
      return;
    }

    // Check if the new status code already exists (only if the code was changed)
    if (editingStatus?.code !== actionStatusCode) {
      const existingStatus = data.statusCodes.find(
        (status) => status.code === actionStatusCode,
      );
      if (existingStatus) {
        toast({
          title: t("message.warning"),
          description:
            t("message.status_code_already_exists_please_use_a_different_code"),
          variant: "destructive",
        });
        return;
      }
    }

    const updatedStatusCodes = data.statusCodes.map((status) => {
      if (status.id === editingStatus?.id) {
        return {
          id: status.id,
          code: actionStatusCode,
          description: actionDescription,
          flag: flag,
          typeOfUserAllow: typeOfClientAllow,
          colorStatus: colorStatus,
          moduleIds: selectedModuleIds,
        };
      }
      return status;
    });

    const response: ApiResponse = await apiClient.patch(
      `${API_ENDPOINTS.STATUS}/${editingStatus?.id}`,
      {
        code: actionStatusCode,
        description: actionDescription,
        flag: flag,
        typeOfUserAllow: typeOfClientAllow,
        colorStatus: colorStatus,
        moduleIds: selectedModuleIds,
      },
    );
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }

    const updatedData = {
      ...data,
      statusCodes: updatedStatusCodes,
    };

    onDataChange(updatedData);
    handleCancelEdit();
  };

  const handleCancelEdit = () => {
    setActionStatusCode("");
    setActionDescription("");
    setTypeOfClientAllow(["Type 1"]);
    setColorStatus("#000000");
    setFlag("ALL");
    setEditingStatus(null);
    setIsEditMode(false);
    setSelectedModuleIds([]);
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>{t("label.status")}</CardTitle>
          <p className="text-sm text-gray-500">
            {t("label.manage_status_codes_and_descriptions")}
          </p>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        selectedStatusIds.length === data.statusCodes.length &&
                        data.statusCodes.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                      aria-label={t("label.select_all_status_codes")}
                    />
                  </TableHead>
                  <TableHead>{t("label.code")}</TableHead>
                  <TableHead>{t("label.description_732f30")}</TableHead>
                  <TableHead>{t("label.flag")}</TableHead>
                  <TableHead>{t("label.type_of_client_allow")}</TableHead>
                  <TableHead>{t("label.color_status")}</TableHead>
                  <TableHead>{t("label.modules")}</TableHead>
                  <TableHead className="w-20">{t("label.actions_7c8mcj")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.statusCodes.map((status: StatusCode, index: number) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Checkbox
                        checked={selectedStatusIds.includes(status?.id || 0)}
                        onCheckedChange={(checked) =>
                          handleSelectStatusCode(
                            status.id as number,
                            checked as boolean,
                          )
                        }
                        aria-label={`Select status code ${status.code}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{status.code}</TableCell>
                    <TableCell>{status.description}</TableCell>
                    <TableCell>{status.flag}</TableCell>
                    <TableCell>
                      {Array.isArray(status.typeOfUserAllow)
                        ? status.typeOfUserAllow.join(", ")
                        : status.typeOfUserAllow || "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: status.colorStatus }}
                        />
                        <span>{status.colorStatus}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {status.modules && status.modules.length > 0
                        ? status.modules.map((m) => m.name).join(", ")
                        : "N/A"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(status)}
                        className="h-8 w-8 p-0"
                        disabled={isEditMode}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>
            {isEditMode
              ? `Edit Status Code: ${editingStatus?.code}`
              : "Create New Status Code"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="statusCode">{t("label.status_code")}</Label>
            <Input
              id="statusCode"
              value={actionStatusCode}
              onChange={(e) => setActionStatusCode(e.target.value)}
              placeholder={t("label.enter_status_code")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">{t("label.description")}</Label>
            <Input
              id="description"
              value={actionDescription}
              onChange={(e) => setActionDescription(e.target.value)}
              placeholder={t("label.enter_description")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clientAllow">{t("label.type_of_client_allow_n290nr")}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full justify-between"
                  id="clientAllow"
                >
                  {typeOfClientAllow.length > 0
                    ? `${typeOfClientAllow.length} type(s) selected`
                    : "Select types"}
                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <div className="p-4 space-y-2">
                  {clientTypes.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`client-type-${type}`}
                        checked={typeOfClientAllow.includes(type)}
                        onCheckedChange={(checked) =>
                          handleClientTypeToggle(type, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={`client-type-${type}`}
                        className="text-sm font-normal"
                      >
                        {type}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            {typeOfClientAllow.length > 0 && (
              <div className="text-sm text-gray-600">
                {t("label.selected")} {typeOfClientAllow.join(", ")}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="colorStatus">{t("label.color_status_q8jrtb")}</Label>
            <Input
              id="colorStatus"
              type="color"
              value={colorStatus}
              onChange={(e) => setColorStatus(e.target.value)}
              placeholder={t("label.enter_color_status")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="assignModule">{t("label.assign_module")}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full justify-between"
                  id="assignModule"
                >
                  {selectedModuleIds.length > 0
                    ? `${selectedModuleIds.length} module(s) selected`
                    : "Select modules"}
                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <div className="p-4 space-y-2">
                  {modules.map((module) => (
                    <div key={module.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`module-${module.id}`}
                        checked={selectedModuleIds.includes(module.id)}
                        onCheckedChange={(checked) =>
                          handleModuleToggle(module.id, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={`module-${module.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {module.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="flag">{t("label.flag_1azkc")}</Label>
            <Select value={flag} onValueChange={setFlag}>
              <SelectTrigger id="flag">
                <SelectValue placeholder={t("label.select_flag")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">{t("button.all")}</SelectItem>
                <SelectItem value="SOME">{t("label.some")}</SelectItem>
                <SelectItem value="NONE">{t("label.none")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-between items-center mt-6">
            <div className="text-sm text-gray-600">
              {selectedStatusIds.length > 0 && (
                <span>{selectedStatusIds.length} {t("label.item_s_selected")}</span>
              )}
            </div>
            <div className="flex space-x-2">
              {isEditMode ? (
                <>
                  <Button
                    onClick={handleUpdate}
                    className="bg-green-600 text-white hover:bg-green-700"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {t("button.update")}
                  </Button>
                  <Button variant="outline" onClick={handleCancelEdit}>
                    <X className="h-4 w-4 mr-2" />
                    {t("button.cancel")}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={handleCreate}
                    className="bg-black text-white hover:bg-gray-800"
                  >
                    {t("button.create")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setActionStatusCode("");
                      setActionDescription("");
                      setTypeOfClientAllow(["Type 1"]);
                      setColorStatus("#000000");
                      setFlag("ALL");
                    }}
                  >
                    {t("button.cancel")}
                  </Button>
                </>
              )}
              <Button
                onClick={handleDelete}
                variant="destructive"
                disabled={selectedStatusIds.length === 0 || isEditMode}
              >
                {t("button.delete")}{selectedStatusIds.length})
              </Button>
              <Button
                onClick={handleExport}
                variant="outline"
                disabled={isEditMode}
              >
                {t("button.export")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatusSettings;
