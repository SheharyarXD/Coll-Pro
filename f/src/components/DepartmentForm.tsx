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
import { Department, Role } from "@/lib/mock-data";
import { useLanguage } from "../contexts/LanguageContext";

interface DepartmentFormProps {
  department: Partial<Department>;
  setDepartment: (department: Partial<Department>) => void;
  roles: Role[];
  onSave: () => void;
  onCancel: () => void;
  isEdit?: boolean;
}

const DepartmentForm: React.FC<DepartmentFormProps> = ({
  department,
  setDepartment,
  roles,
  onSave,
  onCancel,
  isEdit,
}) => {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">{t("label.department_name")}</Label>
        <Input
          id="name"
          value={department.name || ""}
          onChange={(e) =>
            setDepartment({ ...department, name: e.target.value })
          }
          placeholder={t("label.enter_department_name")}
        />
      </div>
      <div>
        <Label htmlFor="description">{t("label.description")}</Label>
        <Input
          id="description"
          value={department.description || ""}
          onChange={(e) =>
            setDepartment({ ...department, description: e.target.value })
          }
          placeholder={t("label.enter_department_description")}
        />
      </div>
      <div>
        <Label htmlFor="defaultRole">{t("label.default_role")}</Label>
        <Select
          value={department.defaultRoleId}
          onValueChange={(value) =>
            setDepartment({ ...department, defaultRoleId: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder={t("label.select_a_default_role")} />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          {t("button.cancel")}
        </Button>
        <Button onClick={onSave}>
          {isEdit ? "Save Changes" : "Create Department"}
        </Button>
      </div>
    </div>
  );
};

export default DepartmentForm;
