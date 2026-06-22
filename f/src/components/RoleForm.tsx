import React from "react";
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
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Role, Permission } from "@/lib/mock-data";
import { useLanguage } from "../contexts/LanguageContext";

interface RoleFormProps {
  role: Partial<Role>;
  setRole: (role: Partial<Role>) => void;
  permissions: Permission[];
  onSave: () => void;
  onCancel: () => void;
  isEdit?: boolean;
}

const RoleForm: React.FC<RoleFormProps> = ({
  role,
  setRole,
  permissions,
  onSave,
  onCancel,
  isEdit,
}) => {
  const { t } = useLanguage();
  const handlePermissionToggle = (permissionId: string) => {
    const currentPermissions = role.permissions || [];
    const updatedPermissions = currentPermissions.includes(permissionId)
      ? currentPermissions.filter((id) => id !== permissionId)
      : [...currentPermissions, permissionId];

    setRole({ ...role, permissions: updatedPermissions });
  };

  const getPermissionsByModule = () => {
    const grouped = permissions.reduce(
      (acc, permission) => {
        if (!acc[permission.module]) {
          acc[permission.module] = [];
        }
        acc[permission.module].push(permission);
        return acc;
      },
      {} as Record<string, Permission[]>,
    );

    return grouped;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">{t("label.role_name")}</Label>
          <Input
            id="name"
            value={role.name || ""}
            onChange={(e) => setRole({ ...role, name: e.target.value })}
            placeholder={t("label.enter_role_name")}
          />
        </div>
        <div>
          <Label htmlFor="level">{t("button.access_level")}</Label>
          <Select
            value={role.level?.toString()}
            onValueChange={(value) =>
              setRole({ ...role, level: parseInt(value) })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">{t("label.level_1_super_admin")}</SelectItem>
              <SelectItem value="2">{t("label.level_2_manager")}</SelectItem>
              <SelectItem value="3">{t("label.level_3_agent")}</SelectItem>
              <SelectItem value="4">{t("label.level_4_viewer")}</SelectItem>
              <SelectItem value="5">{t("label.level_5_limited")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="description">{t("label.description")}</Label>
        <Input
          id="description"
          value={role.description || ""}
          onChange={(e) => setRole({ ...role, description: e.target.value })}
          placeholder={t("label.enter_role_description")}
        />
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="active"
            checked={role.isActive}
            onCheckedChange={(checked) =>
              setRole({ ...role, isActive: checked })
            }
          />
          <Label htmlFor="active">{t("message.active")}</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="default"
            checked={role.isDefault}
            onCheckedChange={(checked) =>
              setRole({ ...role, isDefault: checked })
            }
          />
          <Label htmlFor="default">{t("label.default_role")}</Label>
        </div>
      </div>
      <div>
        <Label>{t("label.permissions")}</Label>
        <ScrollArea className="h-64 border rounded-md p-4">
          {Object.entries(getPermissionsByModule()).map(
            ([module, modulePermissions]) => (
              <div key={module} className="mb-4">
                <h4 className="font-medium mb-2">{module}</h4>
                <div className="space-y-2">
                  {modulePermissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`${isEdit ? "edit" : "create"}-${permission.id}`}
                        checked={role.permissions?.includes(permission.id)}
                        onCheckedChange={() =>
                          handlePermissionToggle(permission.id)
                        }
                      />
                      <Label
                        htmlFor={`${isEdit ? "edit" : "create"}-${permission.id}`}
                        className="text-sm"
                      >
                        {permission.name}
                      </Label>
                    </div>
                  ))}
                </div>
                <Separator className="my-2" />
              </div>
            ),
          )}
        </ScrollArea>
      </div>
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          {t("button.cancel")}
        </Button>
        <Button onClick={onSave}>
          {isEdit ? "Save Changes" : "Create Role"}
        </Button>
      </div>
    </div>
  );
};

export default RoleForm;
