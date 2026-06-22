import React from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Role, getRoleIcon, getRoleBadgeVariant } from "@/lib/mock-data";
import { Edit, Trash2, Copy, Lock, Unlock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

interface RoleCardProps {
  role: Role;
  selectedRoles: string[];
  onSelectRole: (roleId: string) => void;
  onToggleStatus: (roleId: string) => void;
  onClone: (roleId: string) => void;
  onEdit: (role: Role) => void;
  onDelete: (roleId: string) => void;
}

const RoleCard: React.FC<RoleCardProps> = ({
  role,
  selectedRoles,
  onSelectRole,
  onToggleStatus,
  onClone,
  onEdit,
  onDelete,
}) => {
  const { t } = useLanguage();
  const { permissions } = useAuth();
  return (
    <Card key={role.id} className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Checkbox
            checked={selectedRoles.includes(role.id)}
            onCheckedChange={() => onSelectRole(role.id)}
          />
          <div className="flex items-center space-x-2">
            {getRoleIcon(role.level)}
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold">{role.name}</h3>
                <Badge variant={getRoleBadgeVariant(role.level)}>
                  {t("label.level")} {role.level}
                </Badge>
                {role.isDefault && <Badge variant="outline">{t("label.default")}</Badge>}
                {!role.isActive && (
                  <Badge variant="destructive">{t("label.inactive")}</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {role.description}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <p className="text-sm font-medium">{role.userCount} {t("label.users")}</p>
            <p className="text-xs text-muted-foreground">
              {role.permissions.length} {t("label.permissions")}
            </p>
          </div>
          {permissions.includes("manage_access_level") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onToggleStatus(role.id)}
            >
              {role.isActive ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Unlock className="h-4 w-4" />
              )}
            </Button>
          )}
          {permissions.includes("manage_access_level") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onClone(role.id)}
            >
              <Copy className="h-4 w-4" />
            </Button>
          )}
          {permissions.includes("manage_access_level") && (
            <Button variant="outline" size="sm" onClick={() => onEdit(role)}>
              <Edit className="h-4 w-4" />
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              {permissions.includes("manage_access_level") && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={role.userCount > 0}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("label.delete_role")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("label.are_you_sure_you_want_to_delete_this_role_this_action_cannot")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(role.id)}>
                  {t("button.label_delete")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
};

export default RoleCard;
