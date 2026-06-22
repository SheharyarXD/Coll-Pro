import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Department, Role, users } from "@/lib/mock-data";
import { Building, Edit,Trash } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

type User = (typeof users)[0];

interface DepartmentCardProps {
  department: Department;
  roles: Role[];
  users: User[];
  onEdit: (department: Department) => void;
  onDelete: (id: string) => void; 
}

const DepartmentCard: React.FC<DepartmentCardProps> = ({
  department,
  roles,
  users,
  onEdit,
  onDelete,  
}) => {
  const { t } = useLanguage();
  const defaultRole = roles.find((r) => r.id === department.defaultRoleId);
  const departmentUsers = users.filter((u) => u.department === department.name);

  return (
    <Card key={department.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Building className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold">{department.name}</h3>
            <p className="text-sm text-muted-foreground">
              {department.description}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium">
              {departmentUsers.length} {t("label.users")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("label.default")} {defaultRole?.name}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(department)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(department.id)}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default DepartmentCard;
