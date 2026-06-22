import React, { useState, useMemo } from "react";
import { User, UserRole } from "@/types/user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronDown,
  ChevronRight,
  Users,
  UserPlus,
  MoreHorizontal,
  Edit,
  Trash2,
  Crown,
  Shield,
  User as UserIcon,
  Eye,
  Settings,
} from "lucide-react";
import { toast, useToast } from "@/components/ui/use-toast";
import apiClient from "@/lib/api";
import { ApiResponse } from "@/types/api";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "../contexts/LanguageContext";

interface UserHierarchy {
  user: User;
  subordinates: UserHierarchy[];
}

interface UserHierarchyTreeProps {
  users: User[];
  onUpdateUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onAssignSubordinate: (managerId: string, subordinateId: string) => void;
  onRemoveSubordinate: (managerId: string, subordinateId: string) => void;
}

interface UserAssignmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  manager: User;
  availableUsers: User[];
  currentSubordinates: User[];
  onAssign: (subordinateId: string) => void;
  onRemove: (subordinateId: string) => void;
}

const UserAssignmentDialog: React.FC<UserAssignmentDialogProps> = ({
  isOpen,
  onClose,
  manager,
  availableUsers,
  currentSubordinates,
  onAssign,
  onRemove,
}) => {
  const { t } = useLanguage();
  const [selectedUserId, setSelectedUserId] = useState<string>("");

  const handleAssign = async () => {
    
    if (selectedUserId) {
      let payLoad = { manager: manager };
      const response: ApiResponse = await apiClient.patch(
        `${API_ENDPOINTS.USERS}/${selectedUserId}`,
        payLoad,
      );
      if (!response.success) {
        toast({
          title: t("message.something_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }

      onAssign(selectedUserId);
      setSelectedUserId("");
    }
  };

  const handleRemove = async (userId: string) => {
    
    let payLoad = { manager: null };
    const response: ApiResponse = await apiClient.patch(
      `${API_ENDPOINTS.USERS}/${userId}`,
      payLoad,
    );
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }
    onRemove(userId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("label.manage_team_for")} {manager.name}</DialogTitle>
          <DialogDescription>
            {t("label.assign_or_remove_staff_members_from")} {manager.name}{t("label.s_team")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Assign New Staff */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              {t("label.assign_new_staff_member")}
            </Label>
            <div className="flex gap-2">
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={t("label.select_a_staff_member_to_assign")} />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="text-xs">
                            {user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>{user.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {user.role}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAssign} disabled={!selectedUserId}>
                <UserPlus className="h-4 w-4 mr-1" />
                {t("button.assign")}
              </Button>
            </div>
          </div>

          {/* Current Team Members */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              {t("label.current_team_members")}{currentSubordinates.length})
            </Label>
            <div className="border rounded-lg max-h-60 overflow-y-auto">
              {currentSubordinates.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  {t("label.no_team_members_assigned")}
                </div>
              ) : (
                <div className="divide-y">
                  {currentSubordinates.map((subordinate) => (
                    <div
                      key={subordinate.id}
                      className="p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={subordinate.avatar} />
                          <AvatarFallback className="text-xs">
                            {subordinate.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{subordinate.name}</div>
                          <div className="text-sm text-gray-500">
                            {subordinate.role} {t("label.ext")} {subordinate.ext}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {subordinate.role}
                        </Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemove(subordinate.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const UserHierarchyTree: React.FC<UserHierarchyTreeProps> = ({
  users,
  onUpdateUser,
  onDeleteUser,
  onAssignSubordinate,
  onRemoveSubordinate,
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedManager, setSelectedManager] = useState<User | null>(null);
  const [isAssignmentDialogOpen, setIsAssignmentDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Build hierarchy structure
  const hierarchy = useMemo(() => {
    const userMap = new Map<string, User>();
    const subordinateMap = new Map<string, string[]>();

    // Initialize maps
    users.forEach((user) => {
      userMap.set(user.id, user);
      subordinateMap.set(user.id, []);
    });

    // Build relationships from user data
    users.forEach((user) => {
      if (user.subordinateIds && user.subordinateIds.length > 0) {
        subordinateMap.set(user.id, user.subordinateIds);
      }
    });

    const buildHierarchy = (
      userId: string,
      visited = new Set<string>(),
    ): UserHierarchy | null => {
      if (visited.has(userId)) return null; // Prevent circular references
      visited.add(userId);

      const user = userMap.get(userId);
      if (!user) return null;

      const subordinateIds = subordinateMap.get(userId) || [];
      const subordinates = subordinateIds
        .map((id) => buildHierarchy(id, new Set(visited)))
        .filter((hierarchy): hierarchy is UserHierarchy => hierarchy !== null);

      return { user, subordinates };
    };

    // Find root users (users without managers)
    // Prioritize management roles but allow any user without a manager to be a root
    const rootUsers = users
      .filter((user) => !user.managerIds || user.managerIds.length === 0)
      .sort((a, b) => {
        const roleOrder = {
          director: 0,
          manager: 1,
          team_leader: 2,
          collector: 3,
          auditor: 4,
          supervisor: 5,
        };
        const aOrder = roleOrder[a.role as keyof typeof roleOrder] ?? 99;
        const bOrder = roleOrder[b.role as keyof typeof roleOrder] ?? 99;
        return aOrder - bOrder;
      });

    return rootUsers
      .map((user) => buildHierarchy(user.id))
      .filter((hierarchy): hierarchy is UserHierarchy => hierarchy !== null);
  }, [users]);

  const toggleExpanded = (userId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(userId)) {
      newExpanded.delete(userId);
    } else {
      newExpanded.add(userId);
    }
    setExpandedNodes(newExpanded);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "director":
        return <Crown className="h-4 w-4 text-purple-600" />;
      case "manager":
        return <Shield className="h-4 w-4 text-blue-600" />;
      case "team_leader":
        return <Users className="h-4 w-4 text-green-600" />;
      default:
        return <UserIcon className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "director":
        return "bg-purple-100 text-purple-800";
      case "manager":
        return "bg-blue-100 text-blue-800";
      case "team_leader":
        return "bg-green-100 text-green-800";
      case "supervisor":
        return "bg-orange-100 text-orange-800";
      case "auditor":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleManageTeam = (manager: User) => {
    setSelectedManager(manager);
    setIsAssignmentDialogOpen(true);
  };

  const getAvailableUsers = (managerId: string) => {
    const currentSubordinateIds = getCurrentSubordinates(managerId).map(
      (u) => u.id,
    );
    // Only allow management roles (director, manager, team_leader, supervisor) to be assigned as managers
    const managementRoles: UserRole[] = [
      "director",
      "manager",
      "team_leader",
      "supervisor",
    ];
    return users.filter(
      (user) =>
        user.id !== managerId &&
        !currentSubordinateIds.includes(user.id) &&
        managementRoles.includes(
          user.role as
            | "director"
            | "manager"
            | "team_leader"
            | "collector"
            | "auditor"
            | "supervisor",
        ),
    );
  };

  const getCurrentSubordinates = (managerId: string) => {
    const manager = users.find((u) => u.id === managerId);
    if (!manager || !manager.subordinateIds) return [];

    return manager.subordinateIds
      .map((id) => users.find((u) => u.id === id))
      .filter((user): user is User => user !== undefined);
  };

  const handleAssignSubordinate = (subordinateId: string) => {
    
    if (selectedManager) {
      onAssignSubordinate(selectedManager.id, subordinateId);
      toast({
        title: t("message.staff_assigned"),
        description: `Staff member has been assigned to ${selectedManager.name}'s team.`,
      });
    }
  };

  const handleRemoveSubordinate = (subordinateId: string) => {
    
    if (selectedManager) {
      onRemoveSubordinate(selectedManager.id, subordinateId);
      toast({
        title: t("message.staff_removed"),
        description: `Staff member has been removed from ${selectedManager.name}'s team.`,
      });
    }
  };

  const renderHierarchyNode = (hierarchy: UserHierarchy, level = 0) => {
    
    const { user, subordinates } = hierarchy;
    const isExpanded = expandedNodes.has(user.id);
    const hasSubordinates = subordinates.length > 0;
    // Allow any user to potentially manage a team
    const canManageTeam = true;

    // Filter based on search term
    if (
      searchTerm &&
      !user.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return null;
    }

    return (
      <div key={user.id} className="space-y-2">
        <div
          className={`flex items-center gap-3 p-3 rounded-lg border transition-colors hover:bg-gray-50 ${
            level === 0 ? "bg-white shadow-sm" : "bg-gray-50"
          }`}
          style={{ marginLeft: `${level * 24}px` }}
        >
          {/* Expand/Collapse Button */}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => toggleExpanded(user.id)}
            disabled={!hasSubordinates}
          >
            {hasSubordinates ? (
              isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )
            ) : (
              <div className="h-4 w-4" />
            )}
          </Button>

          {/* User Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* User Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {getRoleIcon(user.role)}
              <span className="font-medium">{user.name}</span>
              <Badge className={`text-xs ${getRoleBadgeColor(user.role)}`}>
                {user.role.replace("_", " ")}
              </Badge>
              {user.status === "block" && (
                <Badge variant="secondary" className="text-xs">
                  {t("label.block")}
                </Badge>
              )}
            </div>
            <div className="text-sm text-gray-500">
              {t("label.ext_1alw9")} {user.ext} • {user.designation}
              {subordinates.length > 0 && (
                <span className="ml-2">
                  • {subordinates.length} {t("label.team_member")}
                  {subordinates.length !== 1 ? "s" : ""}
                </span>
              )}
              {user.managerIds && user.managerIds.length > 1 && (
                <span className="ml-2">
                  {t("label.reports_to")} {user.managerIds.length} {t("label.managers")}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {canManageTeam && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleManageTeam(user)}
                className="text-xs"
              >
                <Users className="h-4 w-4 mr-1" />
                {t("button.manage_team")}
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t("button.actions")}</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onUpdateUser(user)}>
                  <Edit className="h-4 w-4 mr-2" />
                  {t("label.edit_user")}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Eye className="h-4 w-4 mr-2" />
                  {t("button.view_details")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDeleteUser(user)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t("label.delete_user")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Subordinates */}
        {isExpanded && subordinates.length > 0 && (
          <div className="space-y-2">
            {subordinates.map((subordinate) =>
              renderHierarchyNode(subordinate, level + 1),
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("label.team_hierarchy")}</h2>
          <p className="text-gray-600">
            {t("label.manage_your_organizational_structure_and_team_assignments")}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <Input
            placeholder={t("label.search_users")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setExpandedNodes(new Set(users.map((u) => u.id)))}
        >
          {t("button.expand_all")}
        </Button>
        <Button variant="outline" onClick={() => setExpandedNodes(new Set())}>
          {t("button.collapse_all")}
        </Button>
      </div>

      {/* Hierarchy Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t("label.organization_structure")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hierarchy.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {t("label.no_hierarchy_structure_found_add_managers_and_team_leaders_t")}
            </div>
          ) : (
            <div className="space-y-4">
              {hierarchy.map((node) => renderHierarchyNode(node))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assignment Dialog */}
      {selectedManager && (
        <UserAssignmentDialog
          isOpen={isAssignmentDialogOpen}
          onClose={() => {
            setIsAssignmentDialogOpen(false);
            setSelectedManager(null);
          }}
          manager={selectedManager}
          availableUsers={getAvailableUsers(selectedManager.id)}
          currentSubordinates={getCurrentSubordinates(selectedManager.id)}
          onAssign={handleAssignSubordinate}
          onRemove={handleRemoveSubordinate}
        />
      )}
    </div>
  );
};

export default UserHierarchyTree;
