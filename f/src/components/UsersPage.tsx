import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Department } from "@/lib/mock-data.tsx";
import { User, UserLiveStatus, UserRole } from "@/types/user";
import React, { useEffect, useMemo, useState } from "react";
import UserHierarchyTree from "./UserHierarchyTree";

import { Branch } from "@/Interfaces/Branch.interface.ts";
import { BusinessSetting } from "@/Interfaces/BusinessSetting.interface.ts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext.tsx";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api.ts";
import { Role } from "@/lib/mock-data.tsx";
import { cn } from "@/lib/utils";
import { ApiResponse } from "@/types/api.ts";
import {
  DotsHorizontalIcon,
  DownloadIcon,
  HomeIcon,
  PersonIcon,
  PlusIcon,
  ReloadIcon,
} from "@radix-ui/react-icons";
import { format } from "date-fns";
import { Check, ChevronsUpDown, X } from "lucide-react";

const initialNewUserState: Omit<
  User,
  | "id"
  | "callsToday"
  | "callsThisWeek"
  | "callSuccessRate"
  | "avgCallDuration"
  | "targetAchievement"
  | "amountCollected"
  | "callsMade"
  | "ptpRate"
  | "lastLogin"
> = {
  name: "",
  role: "",
  role_slug: "",
  roleId: "",
  avatar: "",
  ext: "",
  status: "active" as "active" | "block", // Explicitly cast initial state
  liveStatus: "Idle" as UserLiveStatus,
  staffNo: "",
  icNumber: "",
  dateOfBirth: undefined,
  emergencyContactName: "",
  emergencyContactNumber: "",
  gender: "",
  officerType: "",
  designation: "",
  departmentId: "",
  kpi_0_30: 0,
  kpi_31_60: 0,
  kpi_61_90: 0,
  legalCode: "",
  contact: "",
  accessLevel: "",
  login: "",
  password: "",
  client: [], // Added client field - supports multiple clients
  branchId: "", // Added branch field
  managerIds: [],
  subordinateIds: [],
  inboundCallLimit: 0,
  outboundCallLimit: 0,
  address: "",
  district: "",
  region: "",
};

// Multi-select component for clients
interface MultiSelectProps {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  onCreateNew?: (value: string) => void;
  showSelectAll?: boolean;
  searchPlaceholder?: string;
}


const CALL_LIMIT_OPTIONS = [0, 500, 1000, 1500, 2000, 3000, 5000, 10000];


function UsersPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { permissions } = useAuth();
  const { clients } = useApp();
  const [users, setUsers] = useState<User[] | []>([]);
  const [businessSetting, setBusinessSetting] = useState<
    BusinessSetting[] | []
  >([]);
  const [roles, setRoles] = useState<Role[] | []>([]);
  const [branches, setBranches] = useState<Branch[] | []>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] =
    useState<boolean>(false);
  const [newUser, setNewUser] = useState(initialNewUserState);
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] =
    useState<boolean>(false);
  const [isViewUserDetailsDialogOpen, setIsViewUserDetailsDialogOpen] =
    useState<boolean>(false);
  const [editUser, setEditUser] = useState(initialNewUserState);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<
    "active" | "block" | "All"
  >("All");
  const [filterRole, setFilterRole] = useState<string>("All");
  const [filterClient, setFilterClient] = useState<string>("All");
  const [filterManager, setFilterManager] = useState<string>("All");
  const [filterBranch, setFilterBranch] = useState<string>("All");
  const [filterAssignment, setFilterAssignment] = useState<string>("All");
  const [filterExtension, setFilterExtension] = useState<string>("All");
  const [sortBy, setSortBy] = useState<keyof User>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [assignUsers, setAssignUsers] = useState<User[] | []>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] =
    useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("basic");
  const [editActiveTab, setEditActiveTab] = useState<string>("basic");
  const [viewMode, setViewMode] = useState<"list" | "hierarchy">("list");
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState<boolean>(false);
  const [selectedManagerIds, setSelectedManagerIds] = useState<string[]>([]);
  const [customClients, setCustomClients] = useState<string[]>([]);
  const [isBulkExtensionDialogOpen, setIsBulkExtensionDialogOpen] =
    useState<boolean>(false);
  const [bulkExtensionMode, setBulkExtensionMode] = useState<
    "assign" | "clear"
  >("assign");


  const [departments, setDepartments] = useState<Department[]>();


  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(1000);
  const [totalItems, setTotalItems] = useState<number>(0);

  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const settingResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.BUSINESS_SETTING,
      );
      setBusinessSetting(settingResponse.data);

      const userResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.USERS,
      );
      // const normalizedUsers: User[] = (userResponse.data || []).map(
      //   (user: User & { status?: string }) => ({
      //     ...user,
      //     status:
      //       user.status === "block"
      //         ? "block"
      //         : "active",
      //   }),
      // );
      setUsers(userResponse.data || []);

      const roleResponse: ApiResponse = await apiClient.get(API_ENDPOINTS.ROLE);
      setRoles(roleResponse.data);
      const branchResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.BRANCH,
      );
      setBranches(branchResponse.data);
      // Simulate API call to fetch users
      /*await new Promise((resolve) => setTimeout(resolve, 1000));
      setUsers([
          {
            id: "user-001",
            name: "John D.",
            role: "collector" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
            ext: "101",
            status: "active",
            liveStatus: "On Call" as UserLiveStatus,
            callsToday: 15,
            callsThisWeek: 75,
            callSuccessRate: 85,
            avgCallDuration: 3.5,
            targetAchievement: 90,
            amountCollected: 15000,
            callsMade: 20,
            ptpRate: 75,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "123456789",
            dateOfBirth: new Date("1990-01-15"),
            emergencyContactName: "Jane D.",
            emergencyContactNumber: "987654321",
            gender: "Male",
            officerType: "Type A",
            designation: "Senior Collector",
            legalCode: "LC001",
            contact: "john.d@example.com",
            accessLevel: "User",
            login: "john.d",
            password: "password123",
            client: ["Client A"],
            branchId: "branch-001", // Main Office
            managerIds: ["user-005"], // Assigned to Lisa C.
            subordinateIds: []
          },
          {
            id: "user-002",
            name: "Anna R.",
            role: "collector" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=anna",
            ext: "102",
            status: "active",
            liveStatus: "Break" as UserLiveStatus,
            callsToday: 10,
            callsThisWeek: 60,
            callSuccessRate: 78,
            avgCallDuration: 4.1,
            targetAchievement: 85,
            amountCollected: 12000,
            callsMade: 15,
            ptpRate: 70,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "987654321",
            dateOfBirth: new Date("1992-03-20"),
            emergencyContactName: "Ben R.",
            emergencyContactNumber: "123456789",
            gender: "Female",
            officerType: "Type B",
            designation: "Collector",
            legalCode: "LC002",
            contact: "anna.r@example.com",
            accessLevel: "User",
            login: "anna.r",
            password: "password456",
            client: ["Client B"],
            branchId: "branch-002", // West Coast Branch
            managerIds: ["user-005"], // Assigned to Lisa C.
            subordinateIds: []
          },
          {
            id: "user-003",
            name: "Mike T.",
            role: "collector" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mike",
            ext: "103",
            status: "active",
            liveStatus: "Available" as UserLiveStatus,
            callsToday: 20,
            callsThisWeek: 90,
            callSuccessRate: 90,
            avgCallDuration: 3,
            targetAchievement: 95,
            amountCollected: 18000,
            callsMade: 25,
            ptpRate: 80,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "456789123",
            dateOfBirth: new Date("1988-07-01"),
            emergencyContactName: "Sarah T.",
            emergencyContactNumber: "321987654",
            gender: "Male",
            officerType: "Type A",
            designation: "Collector",
            legalCode: "LC003",
            contact: "mike.t@example.com",
            accessLevel: "User",
            login: "mike.t",
            password: "password789",
            client: ["Client A"],
            branchId: "branch-001", // Main Office
            managerIds: ["user-004", "user-005"], // Assigned to both David B. and Lisa C.
            subordinateIds: []
          },
          {
            id: "user-004",
            name: "David B.",
            role: "auditor" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
            ext: "104",
            status: "active",
            liveStatus: "Available" as UserLiveStatus,
            callsToday: 5,
            callsThisWeek: 25,
            callSuccessRate: 80,
            avgCallDuration: 2.8,
            targetAchievement: 75,
            amountCollected: 8000,
            callsMade: 10,
            ptpRate: 60,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "789123456",
            dateOfBirth: new Date("1985-11-10"),
            emergencyContactName: "Emily B.",
            emergencyContactNumber: "654321987",
            gender: "Male",
            officerType: "Type C",
            designation: "Auditor",
            legalCode: "LC004",
            contact: "david.b@example.com",
            accessLevel: "Manager",
            login: "david.b",
            password: "passwordabc",
            client: ["Client C"],
            branchId: "branch-001", // Main Office
            managerIds: [], // Team leader - no manager
            subordinateIds: ["user-003"] // Manages Mike T.
          },
          {
            id: "user-005",
            name: "Lisa C.",
            role: "manager" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=lisa",
            ext: "105",
            status: "active",
            liveStatus: "Available" as UserLiveStatus,
            callsToday: 8,
            callsThisWeek: 40,
            callSuccessRate: 88,
            avgCallDuration: 3.2,
            targetAchievement: 80,
            amountCollected: 25000,
            callsMade: 12,
            ptpRate: 85,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "321654987",
            dateOfBirth: new Date("1995-05-25"),
            emergencyContactName: "Tom C.",
            emergencyContactNumber: "456123789",
            gender: "Female",
            officerType: "Type A",
            designation: "Manager",
            legalCode: "LC005",
            contact: "lisa.c@example.com",
            accessLevel: "Admin",
            login: "lisa.c",
            password: "passworddef",
            client: ["Client D", "Client A"],
            branchId: "branch-001", // Main Office
            managerIds: [], // Manager - no manager above
            subordinateIds: ["user-001", "user-002", "user-003"] // Manages John D., Anna R., and Mike T.
          },
          {
            id: "user-006",
            name: "Sarah M.",
            role: "team_leader" as UserRole,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
            ext: "106",
            status: "active",
            liveStatus: "Available" as UserLiveStatus,
            callsToday: 12,
            callsThisWeek: 55,
            callSuccessRate: 82,
            avgCallDuration: 3.8,
            targetAchievement: 85,
            amountCollected: 18500,
            callsMade: 18,
            ptpRate: 78,
            lastLogin: new Date().toISOString(),
            staffNo: "NEW",
            icNumber: "654987321",
            dateOfBirth: new Date("1991-09-12"),
            emergencyContactName: "Mark M.",
            emergencyContactNumber: "789456123",
            gender: "Female",
            officerType: "Type B",
            designation: "Team Leader",
            legalCode: "LC006",
            contact: "sarah.m@example.com",
            accessLevel: "Team Leader",
            login: "sarah.m",
            password: "passwordghi",
            client: ["Client B", "Client C"],
            branchId: "branch-002", // West Coast Branch
            managerIds: ["user-005"], // Reports to Lisa C.
            subordinateIds: [] // No direct subordinates yet
          },
        ]);*/
    } catch (err) {
      console.log(err);
      setError(t("message.failed_to_fetch_users"));
    } finally {
      setLoading(false);
    }
  };
  function MultiSelect({
                         options,
                         selected,
                         onChange,
                         placeholder = "Select items...",
                         onCreateNew,
                         showSelectAll = false,
                         searchPlaceholder = "Search items...",
                       }: MultiSelectProps) {
    const [open, setOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState("");

    const handleSelect = (value: string) => {
      if (selected.includes(value)) {
        onChange(selected.filter((item) => item !== value));
      } else {
        onChange([...selected, value]);
      }
    };

    const handleSelectAll = () => {
      if (selected.length === options.length) {
        // If all are selected, deselect all
        onChange([]);
      } else {
        // Select all options
        onChange([...options]);
      }
    };

    const handleCreateNew = () => {
      if (
          inputValue.trim() &&
          !options.includes(inputValue.trim()) &&
          !selected.includes(inputValue.trim())
      ) {
        onChange([...selected, inputValue.trim()]);
        if (onCreateNew) {
          onCreateNew(inputValue.trim());
        }
        setInputValue("");
      }
    };

    const handleRemove = (value: string) => {
      onChange(selected.filter((item) => item !== value));
    };

    const isAllSelected =
        options.length > 0 && selected.length === options.length;

    return (
        <div className="space-y-2">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between"
              >
                {selected.length === 0
                    ? placeholder
                    : isAllSelected
                        ? "All selected"
                        : `${selected.length} selected`}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
              <Command>
                <CommandInput
                    placeholder={searchPlaceholder}
                    value={inputValue}
                    onValueChange={setInputValue}
                />
                <CommandEmpty>
                  {inputValue.trim() && onCreateNew && (
                      <div className="p-2">
                        <Button
                            variant="ghost"
                            className="w-full justify-start"
                            onClick={handleCreateNew}
                        >
                          <PlusIcon className="mr-2 h-4 w-4" />
                          {t("button.label_create")}{inputValue.trim()}"
                        </Button>
                      </div>
                  )}
                </CommandEmpty>
                <CommandGroup>
                  {showSelectAll && options.length > 0 && (
                      <CommandItem
                          onSelect={handleSelectAll}
                          className="font-medium border-b"
                      >
                        <Check
                            className={cn(
                                "mr-2 h-4 w-4",
                                isAllSelected ? "opacity-100" : "opacity-0",
                            )}
                        />
                        {isAllSelected ? "Deselect All" : "Select All"}
                      </CommandItem>
                  )}
                  {options.map((option) => (
                      <CommandItem key={option} onSelect={() => handleSelect(option)}>
                        <Check
                            className={cn(
                                "mr-2 h-4 w-4",
                                selected.includes(option) ? "opacity-100" : "opacity-0",
                            )}
                        />
                        {option}
                      </CommandItem>
                  ))}
                </CommandGroup>
              </Command>
            </PopoverContent>
          </Popover>

          {selected.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selected.map((item) => (
                    <Badge key={item} variant="secondary" className="text-xs">
                      {item}
                      <button
                          className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleRemove(item);
                            }
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={() => handleRemove(item)}
                      >
                        <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                      </button>
                    </Badge>
                ))}
              </div>
          )}
        </div>
    );
  }
  // Get used extensions for display
  const usedExtensions = useMemo(() => {
    return users?.map((user) => user.ext).filter((ext) => ext !== "") || [];
  }, [users]);

  const handleAddUser = async () => {
    // Validate required fields
    if (!newUser.name.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.name_is_required"),
        variant: "destructive",
      });
      return;
    }

    if (!newUser.role) {
      toast({
        title: t("message.validation_error"),
        description: t("message.role_is_required"),
        variant: "destructive",
      });
      return;
    }
    if (!newUser.login.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.login_is_required"),
        variant: "destructive",
      });
      return;
    }

    if (!newUser.password || newUser.password.length < 6) {
      toast({
        title: t("message.validation_error"),
        description: t("message.password_must_be_at_least_6_characters_long"),
        variant: "destructive",
      });
      return;
    }

    // Check if login already exists
    if (users?.some((user) => user.login === newUser.login)) {
      toast({
        title: t("message.login_already_exists"),
        description:
          t("message.this_login_is_already_in_use_please_choose_a_different_login"),
        variant: "destructive",
      });
      return;
    }

    // Validate extension if provided
    if (newUser.ext && usedExtensions.includes(newUser.ext)) {
      toast({
        title: t("message.extension_already_in_use"),
        description: `Extension ${newUser.ext} is already assigned to another user. Please select a different extension.`,
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    let payload: any = { ...newUser };
    payload.username = newUser.login;
    console.log("newUser", newUser);
    // return;
    const userToAdd: User = {
      ...newUser,
      id: `user-${Date.now()}`,
      callsToday: 0,
      callsThisWeek: 0,
      callSuccessRate: 0,
      avgCallDuration: 0,
      targetAchievement: 0,
      amountCollected: 0,
      callsMade: 0,
      ptpRate: 0,
      lastLogin: new Date().toISOString(),
      avatar:
        newUser.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.name}`,
    };
    const response: ApiResponse = await apiClient.post(
      API_ENDPOINTS.USERS,
      payload,
    );
    if (response.success) {
      toast({
        title: t("message.user_added_successfully"),
        description: `${userToAdd.name} has been added with extension ${userToAdd.ext || "none assigned"}.`,
        variant: "default",
      });
      setUsers((prevUsers) => {
        if (!prevUsers) return [userToAdd];

        // If user has managers, update each manager's subordinateIds
        // if (userToAdd.managerIds && userToAdd.managerIds.length > 0) {
        //   return prevUsers.map(user => {
        //     if (userToAdd.managerIds?.includes(user.id)) {
        //       const subordinateIds = user.subordinateIds || [];
        //       if (!subordinateIds.includes(userToAdd.id)) {
        //         return { ...user, subordinateIds: [...subordinateIds, userToAdd.id] };
        //       }
        //     }
        //     return user;
        //   }).concat(userToAdd);
        // }

        if (userToAdd.subordinateIds && userToAdd.subordinateIds.length > 0) {
          return prevUsers
            .map((user) => {
              if (userToAdd.subordinateIds.includes(user.id)) {
                const managerIds = user.managerIds || [];
                if (!managerIds.includes(userToAdd.id)) {
                  return { ...user, managerIds: [...managerIds, userToAdd.id] };
                }
              }
              return user;
            })
            .concat(userToAdd);
        }
        return [...prevUsers, userToAdd];
      });
      setNewUser(initialNewUserState); // Reset form
      setIsAddUserDialogOpen(false);
      setActiveTab("basic");
    } else {
      toast({
        title: t("message.something_went_wrong"),
        description: response.error,
        variant: "destructive",
      });
    }
    setLoading(false);
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes] = await Promise.all([
          apiClient.get<Department[]>(API_ENDPOINTS.DEPARTMENTS),
        ]);

        if (deptRes.success) setDepartments(deptRes.data || []);
      } catch (err) {
        console.error(err);
        toast({ title: t("message.error"), description: t("message.failed_to_load_data"), variant: "destructive" });
      }
    };
    fetchData();
  }, []);
  const handleUpdateUser = async () => {
    if (!userToEdit) return;

    // Validate required fields
    if (!editUser.name.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.name_is_required"),
        variant: "destructive",
      });
      return;
    }

    if (!editUser.role) {
      toast({
        title: t("message.validation_error"),
        description: t("message.role_is_required"),
        variant: "destructive",
      });
      return;
    }

    if (!editUser.login.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.login_is_required"),
        variant: "destructive",
      });
      return;
    }

    if (editUser.password && editUser.password.length < 6) {
      toast({
        title: t("message.validation_error"),
        description: t("message.password_must_be_at_least_6_characters_long"),
        variant: "destructive",
      });
      return;
    }

    // Check if login already exists (excluding current user)
    if (
      users?.some(
        (user) => user.login === editUser.login && user.id !== userToEdit.id,
      )
    ) {
      toast({
        title: t("message.login_already_exists"),
        description:
          t("message.this_login_is_already_in_use_please_choose_a_different_login"),
        variant: "destructive",
      });
      return;
    }

    // Validate extension if provided (excluding current user)
    if (
      editUser.ext &&
      usedExtensions.includes(editUser.ext) &&
      editUser.ext !== userToEdit.ext
    ) {
      toast({
        title: t("message.extension_already_in_use"),
        description: `Extension ${editUser.ext} is already assigned to another user. Please select a different extension.`,
        variant: "destructive",
      });
      return;
    }
    console.log("Edit User", editUser);


    const updatedUser: User = {
      ...userToEdit,
      ...editUser,
      password: editUser.password ? editUser.password : userToEdit.password,
      avatar:
        editUser.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${editUser.name}`,
    };

    setUsers((prevUsers) => {
      if (!prevUsers) return [];

      const oldManagerIds = userToEdit.managerIds || [];
      const newManagerIds = updatedUser.managerIds || [];

      return prevUsers.map((user) => {
        if (user.id === userToEdit.id) {
          return updatedUser;
        }

        // Remove from old managers' subordinates
        if (
          oldManagerIds.includes(user.id) &&
          !newManagerIds.includes(user.id)
        ) {
          const subordinateIds = user.subordinateIds || [];
          return {
            ...user,
            subordinateIds: subordinateIds.filter((id) => id !== userToEdit.id),
          };
        }

        // Add to new managers' subordinates
        if (
          newManagerIds.includes(user.id) &&
          !oldManagerIds.includes(user.id)
        ) {
          const subordinateIds = user.subordinateIds || [];
          if (!subordinateIds.includes(userToEdit.id)) {
            return {
              ...user,
              subordinateIds: [...subordinateIds, userToEdit.id],
            };
          }
        }

        return user;
      });
    });

    const payload: Partial<User> = { ...updatedUser };
    if (!editUser.password) {
      delete payload.password;
    }

    const response: ApiResponse = await apiClient.patch(
      `${API_ENDPOINTS.USERS}/${updatedUser.id}`,
      payload,
    );
    if (!response.success) {
      toast({
        title: t("message.update_failed"),
        description:
          response.message || "Failed to update record. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setEditUser(initialNewUserState); // Reset form
    setUserToEdit(null);
    setIsEditUserDialogOpen(false);
    setEditActiveTab("basic"); // Reset to basic tab

    toast({
      title: t("message.user_updated_successfully"),
      description: `${updatedUser.name} has been updated successfully${updatedUser.client && updatedUser.client.length > 0 ? ` for ${updatedUser.client.join(", ")}` : ""}.`,
      variant: "default",
    });
  };

  const filteredAndSortedUsers = useMemo(() => {
    if (!users) return [];

    const filtered = users.filter((user) => {
      const matchesSearchTerm =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.ext.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.client &&
          user.client.some((client) =>
            client.toLowerCase().includes(searchTerm.toLowerCase()),
          ));
      const matchesStatus =
        filterStatus === "All" || user.status === filterStatus;
      const matchesRole = filterRole === "All" || user.role === filterRole;
      const matchesClient =
        filterClient === "All" ||
        (user.client && user.client.includes(filterClient));
      const matchesBranch =
        filterBranch === "All" || user.branchId === filterBranch;
      const matchesManager =
        filterManager === "All" ||
        (user.managerIds && user.managerIds.includes(filterManager)) ||
        (filterManager === "No Manager" &&
          (!user.managerIds || user.managerIds.length === 0));
      const matchesAssignment =
        filterAssignment === "All" ||
        (filterAssignment === "Assigned" &&
          user.managerIds &&
          user.managerIds.length > 0) ||
        (filterAssignment === "Unassigned" &&
          (!user.managerIds || user.managerIds.length === 0)) ||
        (filterAssignment === "Unassigned Collectors" &&
          user.role === "collector" &&
          (!user.managerIds || user.managerIds.length === 0)) ||
        (filterAssignment === "Unassigned Team Leaders" &&
          user.role === "team_leader" &&
          (!user.managerIds || user.managerIds.length === 0));
      const matchesExtension =
        filterExtension === "All" ||
        (filterExtension === "With Extension" && user.ext && user.ext !== "") ||
        (filterExtension === "Without Extension" &&
          (!user.ext || user.ext === ""));
      return (
        matchesSearchTerm &&
        matchesStatus &&
        matchesRole &&
        matchesClient &&
        matchesBranch &&
        matchesManager &&
        matchesAssignment &&
        matchesExtension
      );
    });

    return filtered.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue === undefined || bValue === undefined) return 0; // Handle undefined values

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }

      // Fallback for other types or mixed types
      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [
    users,
    searchTerm,
    filterStatus,
    filterRole,
    filterClient,
    filterBranch,
    filterManager,
    filterAssignment,
    filterExtension,
    sortBy,
    sortOrder,
  ]);

  // Pagination logic
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setTotalItems(filteredAndSortedUsers.length);
    return filteredAndSortedUsers.slice(startIndex, endIndex);
  }, [filteredAndSortedUsers, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage = parseInt(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setIsViewUserDetailsDialogOpen(true);
  };

  const handleEditUser = (user: User) => {
    // Set the user to edit and populate the form
    setUserToEdit(user);
    setEditUser({
      ...user,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      ext: user.ext,
      status: user.status,
      liveStatus: user.liveStatus,
      staffNo: user.staffNo,
      icNumber: user.icNumber,
      dateOfBirth: user.dateOfBirth,
      emergencyContactName: user.emergencyContactName,
      emergencyContactNumber: user.emergencyContactNumber,
      gender: user.gender,
      officerType: user.officerType,
      designation: user.designation,
      legalCode: user.legalCode,
      contact: user.contact,
      accessLevel: user.accessLevel,
      login: user.login,
      password: user.password,
      client: user.client,
      managerIds: user.managerIds || [],
      subordinateIds: user.subordinateIds || [],
      inboundCallLimit: user.inboundCallLimit ?? 0,
      outboundCallLimit: user.outboundCallLimit ?? 0,
      address: user.address ?? "",
      district: user.district ?? "",
      region: user.region ?? "",
    });
    setEditActiveTab("basic");
    setIsEditUserDialogOpen(true);
  };

  const handleResetPassword = (user: User) => {
    // In a real implementation, you would reset the password and notify the user
    toast({
      title: t("message.password_reset"),
      description: `Password has been reset for ${user.name}. A new password has been sent to their email.`,
    });
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers((prev) => [...prev, userId]);
    } else {
      setSelectedUsers((prev) => prev.filter((id) => id !== userId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(paginatedUsers.map((user) => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (userToDelete) {
      setLoading(true);
      await apiClient.delete(`${API_ENDPOINTS.USERS}/${userToDelete.id}`);
      setLoading(false);
      setUsers((prev) =>
        prev ? prev.filter((user) => user.id !== userToDelete.id) : [],
      );
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      if (selectedUser?.id === userToDelete.id) {
        setSelectedUser(null);
      }
    }
  };

  const handleBulkDelete = () => {
    setIsBulkDeleteDialogOpen(true);
  };

  const confirmBulkDelete = () => {
    const count = selectedUsers.length;
    setUsers((prev) =>
      prev ? prev.filter((user) => !selectedUsers.includes(user.id)) : [],
    );
    setSelectedUsers([]);
    setIsBulkDeleteDialogOpen(false);
    if (selectedUser && selectedUsers.includes(selectedUser.id)) {
      setSelectedUser(null);
    }

    toast({
      title: t("message.users_deleted"),
      description: `${count} user(s) have been deleted successfully.`,
    });
  };

  const handleBulkStatusChange = (status: "active" | "block") => {
    const count = selectedUsers.length;
    setUsers((prev) =>
      prev
        ? prev.map((user) =>
          selectedUsers.includes(user.id) ? { ...user, status } : user,
        )
        : [],
    );
    setSelectedUsers([]);

    toast({
      title: t("message.status_updated"),
      description: `${count} user(s) have been ${status === "active" ? "activated" : "blocked"}.`,
    });
  };

  const handleStatusChange = async (
    userId: string,
    status: "active" | "block",
  ) => {
    const response: ApiResponse = await apiClient.patch(
      `${API_ENDPOINTS.USERS}/${userId}`,
      { status },
    );
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }

    setUsers((prev) =>
      prev
        ? prev.map((user) => (user.id === userId ? { ...user, status } : user))
        : [],
    );

    toast({
      title: t("message.status_updated"),
      description: `User has been ${status === "active" ? "activated" : "blocked"}.`,
    });
  };

  const handleCopyUserId = async (userId: string) => {
    try {
      await navigator.clipboard.writeText(userId);
      toast({ title: t("message.user_id_copied") });
    } catch (error) {
      toast({
        title: t("message.copy_failed"),
        description: t("message.unable_to_copy_the_user_id"),
        variant: "destructive",
      });
    }
  };

  const handleBulkExtensionManagement = () => {
    if (selectedUsers.length === 0) {
      toast({
        title: t("message.no_users_selected"),
        description: t("message.please_select_users_to_manage_extensions"),
        variant: "destructive",
      });
      return;
    }
    setIsBulkExtensionDialogOpen(true);
  };

  const handleBulkExtensionAssign = () => {
    if (selectedUsers.length === 0) return;

    const usersToUpdate =
      users?.filter((user) => selectedUsers.includes(user.id)) || [];
    const availableExts = [...availableExtensions];
    let assignedCount = 0;

    setUsers((prev) =>
      prev
        ? prev.map((user) => {
          if (selectedUsers.includes(user.id) && availableExts.length > 0) {
            const newExt = availableExts.shift();
            if (newExt) {
              assignedCount++;
              return { ...user, ext: newExt };
            }
          }
          return user;
        })
        : [],
    );

    setSelectedUsers([]);
    setIsBulkExtensionDialogOpen(false);

    toast({
      title: t("message.extensions_assigned"),
      description: `${assignedCount} extension(s) have been assigned automatically.`,
    });
  };

  const handleBulkExtensionClear = () => {
    const count = selectedUsers.length;
    setUsers((prev) =>
      prev
        ? prev.map((user) =>
          selectedUsers.includes(user.id) ? { ...user, ext: "" } : user,
        )
        : [],
    );
    setSelectedUsers([]);
    setIsBulkExtensionDialogOpen(false);

    toast({
      title: t("message.extensions_cleared"),
      description: `${count} extension(s) have been cleared.`,
    });
  };

  const handleAssignUsers = () => {
    if (selectedUsers.length === 0) {
      toast({
        title: t("message.no_users_selected"),
        description: t("message.please_select_users_to_assign"),
        variant: "destructive",
      });
      return;
    }

    if (assignableUsers.length === 0) {
      toast({
        title: t("message.no_assignable_users_selected"),
        description:
          t("message.please_select_collectors_or_team_leaders_to_assign_directors"),
        variant: "destructive",
      });
      return;
    }

    setIsAssignDialogOpen(true);
  };

  const confirmAssignUsers = () => {
    if (selectedManagerIds.length === 0) {
      toast({
        title: t("message.no_managers_selected"),
        description:
          t("message.please_select_at_least_one_manager_director_supervisor_or_te"),
        variant: "destructive",
      });
      return;
    }

    if (availableManagers.length === 0) {
      toast({
        title: t("message.no_valid_managers_available"),
        description:
          t("message.collectors_and_team_leaders_can_only_be_added_to_managers_di"),
        variant: "destructive",
      });
      return;
    }

    const count = assignableUsers.length;

    // Update selected collectors/team leaders with new manager assignments
    setUsers((prev) =>
      prev
        ? prev.map((user) =>
          assignableUsers.includes(user.id)
            ? {
              ...user,
              managerIds: [
                ...(user.managerIds || []),
                ...selectedManagerIds,
              ].filter((id, index, arr) => arr.indexOf(id) === index),
            }
            : user,
        )
        : [],
    );

    // Also update the managers' subordinateIds with selected collectors/team leaders
    setUsers((prev) =>
      prev
        ? prev.map((user) =>
          selectedManagerIds.includes(user.id)
            ? {
              ...user,
              subordinateIds: [
                ...(user.subordinateIds || []),
                ...assignableUsers,
              ].filter((id, index, arr) => arr.indexOf(id) === index),
            }
            : user,
        )
        : [],
    );

    setSelectedUsers([]);
    setSelectedManagerIds([]);
    setIsAssignDialogOpen(false);

    toast({
      title: t("message.assignment_successful"),
      description: `${count} collector(s) and team leader(s) have been added to selected managers.`,
    });
  };

  const handleExportUsers = () => {
    const dataToExport = filteredAndSortedUsers.map((user) => ({
      Name: user.name,
      Role: user.role,
      EXT: user.ext,
      Status: user.status,
      "Live Status": user.liveStatus,
      "Calls Today": user.callsToday,
      "Calls This Week": user.callsThisWeek,
      "Call Success Rate": `${user.callSuccessRate}%`,
      "Avg Call Duration": `${user.avgCallDuration} mins`,
      "Staff No": user.staffNo,
      "IC Number": user.icNumber,
      "Date of Birth": user.dateOfBirth
        ? format(new Date(user.dateOfBirth), "yyyy-MM-dd")
        : "",
      "Emergency Contact Name": user.emergencyContactName,
      "Emergency Contact Number": user.emergencyContactNumber,
      Gender: user.gender,
      "Officer Type": user.officerType,
      Designation: user.designation,
      "Legal Code": user.legalCode,
      Contact: user.contact,
      "Access Level": user.accessLevel,
      Login: user.login,
      // Password should not be exported
    }));

    const csvContent = [
      Object.keys(dataToExport[0] || {}).join(","),
      ...dataToExport.map((row) =>
        Object.values(row)
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_export_${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleRefresh = async () => {
    setLoading(true);
    // In a real application, you would refetch data here
    // For now, just simulate loading
    await fetchData();
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };


  const handleAssignSubordinate = (
    managerId: string,
    subordinateId: string,
  ) => {
    setUsers((prevUsers) => {
      if (!prevUsers) return [];

      return prevUsers.map((user) => {
        if (user.id === managerId) {
          // Add subordinate to manager's list
          const subordinateIds = user.subordinateIds || [];
          if (!subordinateIds.includes(subordinateId)) {
            return {
              ...user,
              subordinateIds: [...subordinateIds, subordinateId],
            };
          }
        } else if (user.id === subordinateId) {
          // Add manager to subordinate's manager list
          const managerIds = user.managerIds || [];
          if (!managerIds.includes(managerId)) {
            return { ...user, managerIds: [...managerIds, managerId] };
          }
        }
        return user;
      });
    });

    toast({
      title: t("message.staff_assigned"),
      description: t("message.staff_member_has_been_assigned_successfully"),
    });
  };

  const handleRemoveSubordinate = (
    managerId: string,
    subordinateId: string,
  ) => {
    setUsers((prevUsers) => {
      if (!prevUsers) return [];

      return prevUsers.map((user) => {
        if (user.id === managerId) {
          // Remove subordinate from manager's list
          const subordinateIds = user.subordinateIds || [];
          return {
            ...user,
            subordinateIds: subordinateIds.filter((id) => id !== subordinateId),
          };
        } else if (user.id === subordinateId) {
          // Remove manager from subordinate's manager list
          const managerIds = user.managerIds || [];
          return {
            ...user,
            managerIds: managerIds.filter((id) => id !== managerId),
          };
        }
        return user;
      });
    });

    toast({
      title: t("message.staff_removed"),
      description: t("message.staff_member_has_been_removed_from_the_team"),
    });
  };
  const handleRole = (roleId: string) => {
    setNewUser({
      ...newUser,
      roleId: roleId,
      role: roles.find((role) => role.id == roleId)?.name || "",
    });
    setAssignUsers(
      users.filter(
        (user) => user.roleId > roleId && user.managerIds.length === 0,
      ),
    );
  };
  const uniqueRoles = useMemo(() => {
    return Array.from(new Set(roles || []));
  }, [roles]);

  const uniqueClients = useMemo(() => {
    const allClients =
      clients?.flatMap((client) => client.clientName || []) || [];
    return Array.from(new Set(allClients));
  }, [clients]);

  const uniqueManagers = useMemo(() => {
    const allManagerIds = users?.flatMap((user) => user.managerIds || []) || [];
    const managerUsers =
      users?.filter((user) => allManagerIds.includes(user.id)) || [];
    return managerUsers.map((user) => ({ id: user.id, name: user.name }));
  }, [users]);

  const availableManagers = useMemo(() => {
    if (!users || users.length === 0) return [];

    // Get selected user roles to determine what managers they can be added to
    const selectedUserRoles = selectedUsers
      .map((userId) => {
        const user = users.find((u) => u.id === userId);
        return user?.role;
      })
      .filter(Boolean);

    // If collectors or team leaders are selected, they can be added to managers
    const hasCollectorsOrTeamLeaders =
      selectedUserRoles.includes("collector") ||
      selectedUserRoles.includes("team_leader");

    return users
      .filter((user) => {
        // Allow managers, directors, and supervisors to receive collector/team leader assignments
        const isManagerLevel =
          user.role === "manager" ||
          user.role === "director" ||
          user.role === "supervisor";

        // Team leaders can also manage collectors
        const isTeamLeaderForCollectors =
          user.role === "team_leader" &&
          selectedUserRoles.includes("collector");

        // Don't allow assignment to collectors, auditors, or invalid roles
        const isInvalidRole =
          user.role === "collector" || user.role === "auditor";

        return (
          (isManagerLevel || isTeamLeaderForCollectors) &&
          !isInvalidRole &&
          hasCollectorsOrTeamLeaders
        );
      })
      .map((user) => ({
        id: user.id,
        name: user.name,
        role: user.role,
      }));
  }, [users, selectedUsers]);

  // Get assignable users (collectors and team leaders can be added to managers)
  const assignableUsers = useMemo(() => {
    if (!users || users.length === 0) return [];

    return selectedUsers.filter((userId) => {
      const user = users.find((u) => u.id === userId);
      return user && (user.role === "collector" || user.role === "team_leader");
    });
  }, [selectedUsers, users]);

  // Generate available extensions from dialer system
  const availableExtensions = useMemo(() => {
    // Generate extension numbers from 1000-2000 (extended SIP extension range)
    const allExtensions = Array.from({ length: 1001 }, (_, i) =>
      (1000 + i).toString(),
    );

    // Get currently used extensions
    const usedExtensions =
      users?.map((user) => user.ext).filter((ext) => ext !== "") || [];

    // Return extensions that are not currently used
    return allExtensions.filter((ext) => !usedExtensions.includes(ext));
  }, [users]);

  const handleSort = (column: keyof User) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  // Client statistics
  const clientStats = useMemo(() => {
    if (!users) return [];

    const stats = uniqueClients.map((client) => {
      const clientUsers = users.filter((user) => user.client?.includes(client));
      const activeUsers = clientUsers.filter(
        (user) => user.status === "active",
      ).length;
      const totalCalls = clientUsers.reduce(
        (sum, user) => sum + user.callsToday,
        0,
      );
      const avgSuccessRate =
        clientUsers.length > 0
          ? Math.round(
            clientUsers.reduce((sum, user) => sum + user.callSuccessRate, 0) /
            clientUsers.length,
          )
          : 0;

      return {
        name: client,
        totalUsers: clientUsers.length,
        activeUsers,
        totalCalls,
        avgSuccessRate,
      };
    });

    return stats.sort((a, b) => b.totalUsers - a.totalUsers);
  }, [users, uniqueClients]);

  return (
    <div className="min-h-screen bg-card">
      <div className="max-w-full mx-auto p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            {t("label.users_management_title")}
          </h1>
          <p className="text-muted-foreground">
            {t("label.users_management_description")}
          </p>
        </div>

        {/* Client Statistics */}
        {uniqueClients.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <HomeIcon className="h-5 w-5" />
              {t("label.client_overview")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
              {clientStats.slice(0, 4).map((client) => (
                <Card
                  key={client.name}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setFilterClient(client.name)}
                >
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                          {t("label.client")}
                        </p>
                        <p className="text-sm sm:text-lg font-semibold truncate">
                          {client.name}
                        </p>
                      </div>
                      <HomeIcon className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground flex-shrink-0" />
                    </div>
                    <div className="mt-2 sm:mt-3 space-y-1">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span>{t("button.users")}:</span>
                        <span className="font-medium">
                          {client.activeUsers}/{client.totalUsers}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span>{t("label.calls_today")}:</span>
                        <span className="font-medium">{client.totalCalls}</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span>{t("label.avg_success")}:</span>
                        <span className="font-medium">
                          {client.avgSuccessRate}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* View Mode Tabs */}
        <Tabs
          value={viewMode}
          onValueChange={(value) => setViewMode(value as "list" | "hierarchy")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <PersonIcon className="h-4 w-4" />
              {t("label.list_view")}
            </TabsTrigger>
            <TabsTrigger value="hierarchy" className="flex items-center gap-2">
              <HomeIcon className="h-4 w-4" />
              {t("label.hierarchy_view")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-4">
            <div className="space-y-4 mb-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <Input
                    placeholder={t("label.search_users")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-64 lg:w-80"
                  />
                  <Button
                    variant="outline"
                    onClick={handleRefresh}
                    disabled={loading}
                    size="sm"
                  >
                    <ReloadIcon className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t("button.refresh")}</span>
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={handleExportUsers}
                    size="sm"
                  >
                    <DownloadIcon className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t("button.export")}</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Label className="text-sm">{t("label.status")}:</Label>
                    <Select
                      value={filterStatus}
                      onValueChange={(value: "active" | "block" | "All") =>
                        setFilterStatus(value)
                      }
                    >
                      <SelectTrigger className="w-24 sm:w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        <SelectItem value="active">{t("message.active")}</SelectItem>
                        <SelectItem value="block">{t("message.blocked")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label className="text-sm">{t("label.role")}:</Label>
                    <Select value={filterRole} onValueChange={setFilterRole}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        {uniqueRoles.map((role) => (
                          <SelectItem key={role.id} value={role.name}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label>{t("label.client")}:</Label>
                    <Select
                      value={filterClient}
                      onValueChange={setFilterClient}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        {uniqueClients.map((client) => (
                          <SelectItem key={client} value={client}>
                            {client}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label>{t("label.branch")}:</Label>
                    <Select
                      value={filterBranch}
                      onValueChange={setFilterBranch}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        {branches.map((branch) => (
                          <SelectItem value={String(branch.id)}>
                            {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label>{t("label.extension")}:</Label>
                    <Select
                      value={filterExtension}
                      onValueChange={setFilterExtension}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        <SelectItem value="With Extension">
                          {t("label.with_extension")}
                        </SelectItem>
                        <SelectItem value="Without Extension">
                          {t("label.without_extension")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label>{t("label.manager")}:</Label>
                    <Select
                      value={filterManager}
                      onValueChange={setFilterManager}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">{t("button.all")}</SelectItem>
                        <SelectItem value="No Manager">{t("label.no_manager")}</SelectItem>
                        {uniqueManagers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label>{t("label.sort_by")}:</Label>
                    <Select
                      value={sortBy}
                      onValueChange={(value: keyof User) => setSortBy(value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">{t("label.name")}</SelectItem>
                        <SelectItem value="role">{t("label.role")}</SelectItem>
                        <SelectItem value="status">{t("label.status")}</SelectItem>
                        <SelectItem value="callsToday">{t("label.calls_today")}</SelectItem>
                        <SelectItem value="callSuccessRate">
                          {t("label.success_rate")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                      }
                    >
                      {sortOrder === "asc" ? "↑" : "↓"}
                    </Button>
                  </div>

                  {(searchTerm ||
                    filterStatus !== "All" ||
                    filterRole !== "All" ||
                    filterClient !== "All" ||
                    filterBranch !== "All" ||
                    filterExtension !== "All" ||
                    filterManager !== "All") && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setFilterStatus("All");
                          setFilterRole("All");
                          setFilterClient("All");
                          setFilterBranch("All");
                          setFilterExtension("All");
                          setFilterManager("All");
                        }}
                        className="text-xs"
                      >
                        {t("button.clear_filters")}
                      </Button>
                    )}
                </div>

                {selectedUsers.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">
                      {selectedUsers.length} {t("label.selected")}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAssignUsers}
                      disabled={assignableUsers.length === 0}
                      className={
                        assignableUsers.length === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }
                    >
                      <PersonIcon className="mr-2 h-4 w-4" />
                      {t("button.assign_to_managers")} ({assignableUsers.length})
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkStatusChange("active")}
                    >
                      {t("button.activate")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkStatusChange("block")}
                    >
                      {t("button.deactivate")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBulkExtensionManagement}
                    >
                      {t("button.manage_extensions")}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleBulkDelete}
                    >
                      {t("button.label_delete")}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <Dialog
              open={isAddUserDialogOpen}
              onOpenChange={setIsAddUserDialogOpen}
            >
              <DialogTrigger asChild>
                {permissions.includes("manage_users") && (
                  <Button className="mb-4">
                    {t("button.add_new_user")}
                    <Badge variant="secondary" className="ml-2">
                      {availableExtensions.length} {t("button.ext_available")}
                    </Badge>
                  </Button>
                )}
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <PersonIcon className="h-5 w-5" />
                    {t("button.add_new_user")}
                  </DialogTitle>
                  <DialogDescription>
                    {t("label.add_user_description")}
                  </DialogDescription>
                </DialogHeader>
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger
                      value="basic"
                      className="flex items-center gap-2"
                    >
                      <PersonIcon className="h-4 w-4" />
                      {t("label.basic_info")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="personal"
                      className="flex items-center gap-2"
                    >
                      {t("label.personal")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="work"
                      className="flex items-center gap-2"
                    >
                      {t("label.work_details")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="client"
                      className="flex items-center gap-2"
                    >
                      <HomeIcon className="h-4 w-4" />
                      {t("label.client_and_access")}
                    </TabsTrigger>
                    <TabsTrigger value="kpi" className="flex items-center gap-2">
                      {t("label.kpi")}
                    </TabsTrigger>

                  </TabsList>

                  <TabsContent value="basic" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.basic_information")}</CardTitle>
                        <CardDescription>
                          {t("label.essential_user_details_and_system_settings")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">{t("label.name")}</Label>
                            <Input
                              id="name"
                              value={newUser.name}
                              onChange={(e) =>
                                setNewUser({ ...newUser, name: e.target.value })
                              }
                              placeholder={t("label.enter_full_name")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="role">{t("label.role")}</Label>
                            <Select
                              onValueChange={(value: UserRole) =>
                                handleRole(value)
                              }
                              value={newUser.roleId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.placeholder_select_role")} />
                              </SelectTrigger>
                              <SelectContent>
                                {roles.map((role) => (
                                  <SelectItem value={role.id}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="ext">{t("label.extension")}</Label>
                            <Select
                              value={newUser.ext}
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, ext: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_extension_from_dialer")} />
                              </SelectTrigger>
                              <SelectContent>
                                {availableExtensions.length > 0 ? (
                                  availableExtensions.map((ext) => (
                                    <SelectItem key={ext} value={ext}>
                                      {t("label.extension")} {ext}
                                    </SelectItem>
                                  ))
                                ) : (
                                  <SelectItem value="" disabled>
                                    {t("label.no_extensions_available")}
                                  </SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-muted-foreground">
                                {t("label.available_bv2ze9")} {availableExtensions.length} {t("label.used")}{" "}
                                {usedExtensions.length}
                              </p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setUsers((users) => (users ? [...users] : []))
                                }
                                className="text-xs h-6 px-2"
                              >
                                {t("button.refresh")}
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="status">{t("label.status")}</Label>
                            <Select
                              onValueChange={(value: "active" | "block") =>
                                setNewUser({ ...newUser, status: value })
                              }
                              value={newUser.status}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_status")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">{t("message.active")}</SelectItem>
                                <SelectItem value="block">
                                  {t("message.blocked")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* <div className="space-y-2">
                          <Label htmlFor="liveStatus">Live Status</Label>
                          <Select
                            onValueChange={(value: UserLiveStatus) =>
                              setNewUser({ ...newUser, liveStatus: value })
                            }
                            value={newUser.liveStatus}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Live Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Available">
                                Available
                              </SelectItem>
                              <SelectItem value="On Call">On Call</SelectItem>
                              <SelectItem value="Break">On Break</SelectItem>
                              <SelectItem value="Offline">Offline</SelectItem>
                            </SelectContent>
                          </Select>
                        </div> */}

                        <div className="grid grid-cols-2 gap-4">
                          {/* Inbound Call Limit */}
                          <div className="space-y-2">
                            <Label>{t("label.inbound_call_limit")}</Label>
                            <Select
                              value={String(newUser.inboundCallLimit ?? 0)}
                              onValueChange={(value) =>
                                setNewUser({
                                  ...newUser,
                                  inboundCallLimit: Number(value),
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_inbound_limit")} />
                              </SelectTrigger>
                              <SelectContent>
                                {CALL_LIMIT_OPTIONS.map((limit) => (
                                  <SelectItem key={limit} value={String(limit)}>
                                    {limit} {t("label.calls")}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Outbound Call Limit */}
                          <div className="space-y-2">
                            <Label>{t("label.outbound_call_limit")}</Label>
                            <Select
                              value={String(newUser.outboundCallLimit ?? 0)}
                              onValueChange={(value) =>
                                setNewUser({
                                  ...newUser,
                                  outboundCallLimit: Number(value),
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_outbound_limit")} />
                              </SelectTrigger>
                              <SelectContent>
                                {CALL_LIMIT_OPTIONS.map((limit) => (
                                  <SelectItem key={limit} value={String(limit)}>
                                    {limit} {t("label.calls")}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="personal" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.personal_information")}</CardTitle>
                        <CardDescription>
                          {t("label.personal_details_and_emergency_contacts")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="staffNo">{t("label.staff_number")}</Label>
                            <Input
                              id="staffNo"
                              value={newUser.staffNo}
                              onChange={(e) =>
                                setNewUser({
                                  ...newUser,
                                  staffNo: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_staff_number")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="icNumber">{t("label.ic_number")}</Label>
                            <Input
                              id="icNumber"
                              value={newUser.icNumber}
                              onChange={(e) =>
                                setNewUser({
                                  ...newUser,
                                  icNumber: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_ic_number")}
                            />
                          </div>
                        </div>
<div className="space-y-2">
  <Label htmlFor="address">{t("label.address")}</Label>
  <Input
    id="address"
    value={newUser.address}
    onChange={(e) =>
      setNewUser({ ...newUser, address: e.target.value })
    }
    placeholder={t("label.address_placeholder")}
  />
</div>
<div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <Label htmlFor="district">{t("label.district")}</Label>
    <Input
      id="district"
      value={newUser.district}
      onChange={(e) =>
        setNewUser({ ...newUser, district: e.target.value })
      }
      placeholder={t("label.enter_district")}
    />
  </div>

  <div className="space-y-2">
    <Label htmlFor="region">{t("label.region")}</Label>
    <Input
      id="region"
      value={newUser.region}
      onChange={(e) =>
        setNewUser({ ...newUser, region: e.target.value })
      }
      placeholder={t("label.enter_region")}
    />
  </div>
</div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="dateOfBirth">{t("label.date_of_birth")}</Label>
                            <Input
                              id="dateOfBirth"
                              type="date"
                              value={
                                newUser.dateOfBirth
                                  ? format(newUser.dateOfBirth, "yyyy-MM-dd")
                                  : ""
                              }
                              onChange={(e) => {
                                const dateValue = e.target.value
                                  ? new Date(e.target.value)
                                  : undefined;
                                setNewUser({
                                  ...newUser,
                                  dateOfBirth: dateValue,
                                });
                              }}
                              placeholder={t("label.yyyy_mm_dd")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="gender">{t("label.gender")}</Label>
                            <Select
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, gender: value })
                              }
                              value={newUser.gender}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.placeholder_select_gender")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Male">{t("label.male")}</SelectItem>
                                <SelectItem value="Female">{t("label.female")}</SelectItem>
                                <SelectItem value="Other">{t("label.other")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="emergencyContactName">
                              {t("label.emergency_contact_name")}
                            </Label>
                            <Input
                              id="emergencyContactName"
                              value={newUser.emergencyContactName}
                              onChange={(e) =>
                                setNewUser({
                                  ...newUser,
                                  emergencyContactName: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_emergency_contact_name")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="emergencyContactNumber">
                              {t("label.emergency_contact_number")}
                            </Label>
                            <Input
                              id="emergencyContactNumber"
                              value={newUser.emergencyContactNumber}
                              onChange={(e) =>
                                setNewUser({
                                  ...newUser,
                                  emergencyContactNumber: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_emergency_contact_number")}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="contact">{t("label.contact_information")}</Label>
                          <Input
                            id="contact"
                            value={newUser.contact}
                            onChange={(e) =>
                              setNewUser({
                                ...newUser,
                                contact: e.target.value,
                              })
                            }
                            placeholder={t("label.enter_email_or_phone_number")}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="work" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.work_details")}</CardTitle>
                        <CardDescription>
                          {t("label.job_related_information_and_classifications")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="designation">{t("label.designation")}</Label>
                            <Input
                              id="designation"
                              value={newUser.designation}
                              onChange={(e) =>
                                setNewUser({
                                  ...newUser,
                                  designation: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_job_designation")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="officerType">{t("label.officer_type")}</Label>
                            <Select
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, officerType: value })
                              }
                              value={newUser.officerType}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_officer_type")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Type A">{t("label.type_a")}</SelectItem>
                                <SelectItem value="Type B">{t("label.type_b")}</SelectItem>
                                <SelectItem value="Type C">{t("label.type_c")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="legalCode">{t("label.legal_code")}</Label>
                          <Input
                            id="legalCode"
                            value={newUser.legalCode}
                            onChange={(e) =>
                              setNewUser({
                                ...newUser,
                                legalCode: e.target.value,
                              })
                            }
                            placeholder={t("label.enter_legal_code")}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="client" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.client_assignment_and_system_access")}</CardTitle>
                        <CardDescription>
                          {t("label.client_assignment_and_login_credentials")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="client">{t("label.client_assignment")}</Label>
                          <MultiSelect
                            options={clients
                              .filter((client) => client.userId == null)
                              .flatMap((client) => client.clientName)}
                            selected={newUser.client || []}
                            onChange={(selected) =>
                              setNewUser({ ...newUser, client: selected })
                            }
                            placeholder={t("button.select_clients_h58qvq")}
                            onCreateNew={(newClient) => {
                              // Add the new client to the custom clients list so it's available for future use
                              setCustomClients((prev) => [...prev, newClient]);
                              toast({
                                title: t("message.new_client_created"),
                                description: `Client "${newClient}" has been added and is now available for assignment.`,
                              });
                            }}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="accessLevel">{t("button.access_level")}</Label>
                            <Select
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, accessLevel: value })
                              }
                              value={newUser.accessLevel}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.placeholder_select_access_level")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Admin">{t("label.admin")}</SelectItem>
                                <SelectItem value="Manager">{t("label.manager")}</SelectItem>
                                <SelectItem value="User">{t("label.user")}</SelectItem>
                                <SelectItem value="Viewer">{t("label.viewer")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="branchId">{t("label.branch_assignment")}</Label>
                            <Select
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, branchId: value })
                              }
                              value={newUser.branchId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_branch")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">
                                  {t("label.no_branch")}
                                </SelectItem>
                                {branches.map((branch) => (
                                  <SelectItem value={String(branch.id)}>
                                    {branch.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Department Selection */}
                          <div className="space-y-2">
                            <Label>{t("label.select_department")}</Label>
                            <Select
                              value={newUser.departmentId}
                              onValueChange={(value) =>
                                setNewUser({ ...newUser, departmentId: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_department_ld4tgq")} />
                              </SelectTrigger>
                              <SelectContent>
                                {departments?.map((dept) => (
                                  <SelectItem key={dept.id} value={dept.id}>
                                    {dept.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="manager">{t("label.assign_to")}</Label>
                          <div className="space-y-2">
                            <div className="border rounded-md p-2 min-h-[40px] max-h-32 overflow-y-auto">
                              {newUser.subordinateIds &&
                                newUser.subordinateIds.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {newUser.subordinateIds.map(
                                    (subordinateId) => {
                                      const subordinate = users?.find(
                                        (u) => u.id === subordinateId,
                                      );
                                      return subordinate ? (
                                        <Badge
                                          key={subordinateId}
                                          variant="secondary"
                                          className="flex items-center gap-1"
                                        >
                                          {subordinate.name}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const updatedSubordinateIds =
                                                newUser.subordinateIds?.filter(
                                                  (id) => id !== subordinateId,
                                                ) || [];
                                              setNewUser({
                                                ...newUser,
                                                subordinateIds:
                                                  updatedSubordinateIds,
                                              });
                                            }}
                                            className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                                          >
                                            <X className="h-3 w-3" />
                                          </button>
                                        </Badge>
                                      ) : null;
                                    },
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-500 text-sm">
                                  {t("message.no_managers_selected")}
                                </span>
                              )}
                            </div>
                            <Select
                              onValueChange={(value) => {
                                if (
                                  value !== "none" &&
                                  !newUser.subordinateIds?.includes(value)
                                ) {
                                  const updatedSubordinateIds = [
                                    ...(newUser.subordinateIds || []),
                                    value,
                                  ];
                                  setNewUser({
                                    ...newUser,
                                    subordinateIds: updatedSubordinateIds,
                                  });
                                }
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.assign_to_role")} />
                              </SelectTrigger>
                              <SelectContent>
                                {assignUsers
                                  ?.filter(
                                    (staff) =>
                                      !newUser.subordinateIds?.includes(
                                        staff.id,
                                      ),
                                    //   &&
                                    // ['director', 'manager', 'team_leader', 'supervisor', 'collector'].includes(staff.role)
                                  )
                                  .map((staff) => (
                                    <SelectItem key={staff.id} value={staff.id}>
                                      {staff.name} ({staff.role})
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="login">{t("label.login")}</Label>
                            <div className="flex gap-2">
                              <Input
                                id="login"
                                value={newUser.login}
                                onChange={(e) =>
                                  setNewUser({
                                    ...newUser,
                                    login: e.target.value,
                                  })
                                }
                                placeholder={t("label.enter_username_email")}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (newUser.name) {
                                    const login = newUser.name
                                      .toLowerCase()
                                      .replace(/\s+/g, ".");
                                    setNewUser({ ...newUser, login });
                                  }
                                }}
                                disabled={!newUser.name}
                                className="text-xs"
                              >
                                {t("button.auto")}
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="password">{t("label.password")}</Label>
                            <div className="flex gap-2">
                              <Input
                                id="password"
                                type="text"
                                value={newUser.password}
                                onChange={(e) =>
                                  setNewUser({
                                    ...newUser,
                                    password: e.target.value,
                                  })
                                }
                                placeholder={t("label.enter_password_min_6_chars")}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const password =
                                    Math.random().toString(36).slice(-8) +
                                    Math.random()
                                      .toString(36)
                                      .slice(-2)
                                      .toUpperCase();
                                  setNewUser({ ...newUser, password });
                                }}
                                className="text-xs"
                              >
                                {t("button.generate")}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="kpi" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.kpi_percentage")}</CardTitle>
                        <CardDescription>
                          {t("label.set_kpi_targets_for_different_aging_buckets")}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-6">



                        {/* KPI Inputs */}
                        <div className="grid grid-cols-3 gap-4">

                          <div className="space-y-2">
                            <Label>{t("label.kpi_0_30_days")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={newUser.kpi_0_30}
                              onChange={(e) =>
                                setNewUser({ ...newUser, kpi_0_30: Number(e.target.value) })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>{t("label.kpi_31_60_days")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={newUser.kpi_31_60}
                              onChange={(e) =>
                                setNewUser({ ...newUser, kpi_31_60: Number(e.target.value) })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>{t("label.kpi_61_90_days")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={newUser.kpi_61_90}
                              onChange={(e) =>
                                setNewUser({ ...newUser, kpi_61_90: Number(e.target.value) })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                </Tabs>

                <div className="flex justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewUser(initialNewUserState);
                      setActiveTab("basic");
                    }}
                  >
                    {t("button.reset_form")}
                  </Button>
                  <Button
                    onClick={handleAddUser}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    {t("button.add_user")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog
              open={isEditUserDialogOpen}
              onOpenChange={setIsEditUserDialogOpen}
            >
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <PersonIcon className="h-5 w-5" />
                    {t("label.edit_user")}
                  </DialogTitle>
                  <DialogDescription>
                    {t("label.update_user_account_details_and_client_assignment")}
                  </DialogDescription>
                </DialogHeader>
                <Tabs
                  value={editActiveTab}
                  onValueChange={setEditActiveTab}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger
                      value="basic"
                      className="flex items-center gap-2"
                    >
                      <PersonIcon className="h-4 w-4" />
                      {t("label.basic_info")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="personal"
                      className="flex items-center gap-2"
                    >
                      {t("label.personal")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="work"
                      className="flex items-center gap-2"
                    >
                      {t("label.work_details")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="client"
                      className="flex items-center gap-2"
                    >
                      <HomeIcon className="h-4 w-4" />
                      {t("label.client_and_access")}
                    </TabsTrigger>
                    <TabsTrigger value="kpi" className="flex items-center gap-2">
                      {t("label.kpi")}
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.basic_information")}</CardTitle>
                        <CardDescription>
                          {t("label.essential_user_details_and_system_settings")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-name">{t("label.name")}</Label>
                            <Input
                              id="edit-name"
                              value={editUser.name}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  name: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_full_name")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-role">{t("label.role")}</Label>
                            <Select
                              onValueChange={(value: UserRole) =>
                                setEditUser({
                                  ...editUser,
                                  roleId: value,
                                  role:
                                    roles.find((role) => role.id == value)
                                      ?.name || "",
                                })
                              }
                              value={editUser.roleId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_role")} />
                              </SelectTrigger>
                              <SelectContent>
                                {roles.map((role) => (
                                  <SelectItem value={role.id}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-ext">{t("label.extension")}</Label>
                            <Select
                              value={editUser.ext}
                              onValueChange={(value) =>
                                setEditUser({ ...editUser, ext: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_extension_from_dialer")} />
                              </SelectTrigger>
                              <SelectContent>
                                {/* Show current extension if it exists */}
                                {userToEdit?.ext && (
                                  <SelectItem
                                    key={userToEdit.ext}
                                    value={userToEdit.ext}
                                  >
                                    {t("label.extension")} {userToEdit.ext} {t("label.current")}
                                  </SelectItem>
                                )}
                                {/* Show available extensions */}
                                {availableExtensions.length > 0 ? (
                                  availableExtensions.map((ext) => (
                                    <SelectItem key={ext} value={ext}>
                                      {t("label.extension")} {ext}
                                    </SelectItem>
                                  ))
                                ) : (
                                  <SelectItem value="" disabled>
                                    {t("label.no_extensions_available")}
                                  </SelectItem>
                                )}
                                {/* Option to clear extension */}
                                <SelectItem value="">{t("label.no_extension")}</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-muted-foreground">
                                {t("label.available_bv2ze9")} {availableExtensions.length} {t("label.used")}{" "}
                                {usedExtensions.length}
                              </p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setUsers((users) => (users ? [...users] : []))
                                }
                                className="text-xs h-6 px-2"
                              >
                                {t("button.refresh")}
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-status">{t("label.status")}</Label>
                            <Select
                              onValueChange={(value: "active" | "block") =>
                                setEditUser({ ...editUser, status: value })
                              }
                              value={editUser.status}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_status")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">{t("message.active")}</SelectItem>
                                <SelectItem value="block">
                                  {t("message.blocked")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-liveStatus">{t("label.live_status")}</Label>
                            <Select
                              onValueChange={(value: UserLiveStatus) =>
                                setEditUser({ ...editUser, liveStatus: value })
                              }
                              value={editUser.liveStatus}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_live_status")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Available">
                                  {t("label.available")}
                                </SelectItem>
                                <SelectItem value="On Call">{t("label.on_call")}</SelectItem>
                                <SelectItem value="Break">{t("label.break")}</SelectItem>
                                <SelectItem value="Offline">{t("label.offline")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-avatar">{t("label.avatar_url")}</Label>
                            <Input
                              id="edit-avatar"
                              value={editUser.avatar}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  avatar: e.target.value,
                                })
                              }
                              placeholder={t("label.https_example_com_avatar_jpg")}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            {/* Inbound Call Limit */}
                            <div className="space-y-2">
                              <Label>{t("label.inbound_call_limit")}</Label>
                              <Select
                                value={String(editUser.inboundCallLimit ?? 0)}
                                onValueChange={(value) =>
                                  setEditUser({
                                    ...editUser,
                                    inboundCallLimit: Number(value),
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_inbound_limit")} />
                                </SelectTrigger>
                                <SelectContent className="max-h-60 overflow-y-auto">
                                  {CALL_LIMIT_OPTIONS.map((limit) => (
                                    <SelectItem key={limit} value={String(limit)}>
                                      {limit} {t("label.calls")}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Outbound Call Limit */}
                            <div className="space-y-2">
                              <Label>{t("label.outbound_call_limit")}</Label>
                              <Select
                                value={String(editUser.outboundCallLimit ?? 0)}
                                onValueChange={(value) =>
                                  setEditUser({
                                    ...editUser,
                                    outboundCallLimit: Number(value),
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_outbound_limit")} />
                                </SelectTrigger>
                                <SelectContent className="max-h-60 overflow-y-auto">
                                  {CALL_LIMIT_OPTIONS.map((limit) => (
                                    <SelectItem key={limit} value={String(limit)}>
                                      {limit} {t("label.calls")}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="personal" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.personal_information")}</CardTitle>
                        <CardDescription>
                          {t("label.personal_details_and_emergency_contacts")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-staffNo">{t("label.staff_number")}</Label>
                            <Input
                              id="edit-staffNo"
                              value={editUser.staffNo}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  staffNo: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_staff_number")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-icNumber">{t("label.ic_number")}</Label>
                            <Input
                              id="edit-icNumber"
                              value={editUser.icNumber}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  icNumber: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_ic_number")}
                            />
                          </div>
                        </div>
<div className="space-y-2">
  <Label htmlFor="address">{t("label.address")}</Label>
  <Input
    id="address"
    value={editUser.address}
    onChange={(e) =>
      setEditUser({ ...editUser, address: e.target.value })
    }
    placeholder={t("label.address_placeholder")}
  
  />
</div>
<div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <Label htmlFor="district">{t("label.district")}</Label>
    <Input
      id="district"
      value={editUser.district}
      onChange={(e) =>
        setEditUser({ ...editUser, district: e.target.value })
      }
      placeholder={t("label.enter_district")}
    />
  </div>

  <div className="space-y-2">
    <Label htmlFor="region">{t("label.region")}</Label>
    <Input
      id="region"
      value={editUser.region}
      onChange={(e) =>
        setEditUser({ ...editUser, region: e.target.value })
      }
      placeholder={t("label.enter_region")}
    />
  </div>
</div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-dateOfBirth">
                              {t("label.date_of_birth")}
                            </Label>
                            <Input
                              id="edit-dateOfBirth"
                              type="date"
                              value={
                                editUser.dateOfBirth
                                  ? format(
                                    new Date(editUser.dateOfBirth),
                                    "yyyy-MM-dd",
                                  )
                                  : ""
                              }
                              onChange={(e) => {
                                const dateValue = e.target.value
                                  ? new Date(e.target.value)
                                  : undefined;
                                setEditUser({
                                  ...editUser,
                                  dateOfBirth: dateValue,
                                });
                              }}
                              placeholder={t("label.yyyy_mm_dd")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-gender">{t("label.gender")}</Label>
                            <Select
                              onValueChange={(value) =>
                                setEditUser({ ...editUser, gender: value })
                              }
                              value={editUser.gender}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_gender")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Male">{t("label.male")}</SelectItem>
                                <SelectItem value="Female">{t("label.female")}</SelectItem>
                                <SelectItem value="Other">{t("label.other")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-emergencyContactName">
                              {t("label.emergency_contact_name")}
                            </Label>
                            <Input
                              id="edit-emergencyContactName"
                              value={editUser.emergencyContactName}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  emergencyContactName: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_emergency_contact_name")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-emergencyContactNumber">
                              {t("label.emergency_contact_number")}
                            </Label>
                            <Input
                              id="edit-emergencyContactNumber"
                              value={editUser.emergencyContactNumber}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  emergencyContactNumber: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_emergency_contact_number")}
                            />
                          </div>

                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="work" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.work_details")}</CardTitle>
                        <CardDescription>
                          {t("label.professional_information_and_work_related_details")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-officerType">
                              {t("label.officer_type")}
                            </Label>
                            <Input
                              id="edit-officerType"
                              value={editUser.officerType}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  officerType: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_officer_type")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-designation">
                              {t("label.designation")}
                            </Label>
                            <Input
                              id="edit-designation"
                              value={editUser.designation}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  designation: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_designation")}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-legalCode">{t("label.legal_code")}</Label>
                            <Input
                              id="edit-legalCode"
                              value={editUser.legalCode}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  legalCode: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_legal_code")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-contact">{t("label.contact")}</Label>
                            <Input
                              id="edit-contact"
                              value={editUser.contact}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  contact: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_contact_information")}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="client" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.client_and_access")}</CardTitle>
                        <CardDescription>
                          {t("label.client_assignment_and_system_access_credentials")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="edit-client">
                                {t("label.client_assignment")}
                              </Label>
                              <MultiSelect
                                options={uniqueClients}
                                selected={editUser.client || []}
                                onChange={(selected) =>
                                  setEditUser({ ...editUser, client: selected })
                                }
                                placeholder={t("button.select_clients_h58qvq")}
                                onCreateNew={(newClient) => {
                                  // Add the new client to the custom clients list so it's available for future use
                                  setCustomClients((prev) => [
                                    ...prev,
                                    newClient,
                                  ]);
                                  toast({
                                    title: t("message.new_client_created"),
                                    description: `Client "${newClient}" has been added and is now available for assignment.`,
                                  });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="edit-branchId">
                                {t("label.branch_assignment")}
                              </Label>
                              <Select
                                onValueChange={(value) =>
                                  setEditUser({ ...editUser, branchId: value })
                                }
                                value={editUser.branchId}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_branch")} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="">
                                    {t("label.no_branch")}
                                  </SelectItem>
                                  {branches.map((branch) => (
                                    <SelectItem value={String(branch.id)}>
                                      {branch.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="edit-accessLevel">
                                {t("button.access_level")}
                              </Label>
                              <Select
                                onValueChange={(value) =>
                                  setEditUser({
                                    ...editUser,
                                    accessLevel: value,
                                  })
                                }
                                value={editUser.accessLevel}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_access_level")} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="User">{t("label.user")}</SelectItem>
                                  <SelectItem value="Manager">
                                    {t("label.manager")}
                                  </SelectItem>
                                  <SelectItem value="Admin">{t("label.admin")}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Department Selection */}
                            <div className="space-y-2">
                              <Label>{t("label.select_department")}</Label>
                              <Select
                                value={editUser.departmentId}
                                onValueChange={(value) =>
                                  setEditUser({ ...editUser, departmentId: value })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_department_ld4tgq")} />
                                </SelectTrigger>
                                <SelectContent>
                                  {departments?.map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                      {dept.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="edit-manager">{t("label.assign_to")}</Label>
                          <div className="space-y-2">
                            <div className="border rounded-md p-2 min-h-[40px] max-h-32 overflow-y-auto">
                              {editUser.managerIds &&
                                editUser.managerIds.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {editUser.managerIds.map((managerId) => {
                                    const manager = users?.find(
                                      (u) => u.id === managerId,
                                    );
                                    return manager ? (
                                      <Badge
                                        key={managerId}
                                        variant="secondary"
                                        className="flex items-center gap-1"
                                      >
                                        {manager.name}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updatedManagerIds =
                                              editUser.managerIds?.filter(
                                                (id) => id !== managerId,
                                              ) || [];
                                            setEditUser({
                                              ...editUser,
                                              managerIds: updatedManagerIds,
                                            });
                                          }}
                                          className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                                        >
                                          <X className="h-3 w-3" />
                                        </button>
                                      </Badge>
                                    ) : null;
                                  })}
                                </div>
                              ) : (
                                <span className="text-gray-500 text-sm">
                                  {t("message.no_managers_selected")}
                                </span>
                              )}
                            </div>
                            <Select
                              onValueChange={(value) => {
                                if (
                                  value !== "none" &&
                                  !editUser.managerIds?.includes(value)
                                ) {
                                  const updatedManagerIds = [
                                    ...(editUser.managerIds || []),
                                    value,
                                  ];
                                  setEditUser({
                                    ...editUser,
                                    managerIds: updatedManagerIds,
                                  });
                                }
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.assign_to_role")} />
                              </SelectTrigger>
                              <SelectContent>
                                {users
                                  ?.filter(
                                    (staff) =>
                                      staff.id !== (userToEdit?.id || "new") &&
                                      !editUser.managerIds?.includes(
                                        staff.id,
                                      ) &&
                                      [
                                        "director",
                                        "manager",
                                        "team_leader",
                                        "supervisor",
                                        "collector",
                                      ].includes(staff.role),
                                  )
                                  .map((staff) => (
                                    <SelectItem key={staff.id} value={staff.id}>
                                      {staff.name} ({staff.role})
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-login">{t("label.login")}</Label>
                            <Input
                              id="edit-login"
                              value={editUser.login}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  login: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_login_username")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="edit-password">{t("label.password")}</Label>
                            <Input
                              id="edit-password"
                              type="password"
                              value={editUser.password}
                              onChange={(e) =>
                                setEditUser({
                                  ...editUser,
                                  password: e.target.value,
                                })
                              }
                              placeholder={t("label.enter_password_min_6_characters")}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="kpi" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("label.kpi_percentage")}</CardTitle>
                        <CardDescription>
                          {t("label.set_kpi_targets_for_different_aging_buckets")}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-6">


                        {/* KPI Inputs */}
                        <div className="grid grid-cols-3 gap-4">

                          <div className="space-y-2">
                            <Label>{t("label.kpi_0_30_days")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={editUser.kpi_0_30}
                              onChange={(e) =>
                                setEditUser({ ...editUser, kpi_0_30: Number(e.target.value) || 0 })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>{t("label.kpi_31_60_days_3jvnsg")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={editUser.kpi_31_60}
                              onChange={(e) =>
                                setEditUser({ ...editUser, kpi_31_60: Number(e.target.value) || 0 })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>{t("label.kpi_61_90_days")}</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={editUser.kpi_61_90}
                              onChange={(e) =>
                                setEditUser({ ...editUser, kpi_61_90: Number(e.target.value) || 0 })
                              }
                              placeholder={t("label.enter_kpi")}
                            />
                          </div>

                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                </Tabs>

                <div className="flex justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditUser(initialNewUserState);
                      setEditActiveTab("basic");
                      setIsEditUserDialogOpen(false);
                    }}
                  >
                    {t("button.cancel")}
                  </Button>
                  <Button
                    onClick={handleUpdateUser}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <PersonIcon className="h-4 w-4 mr-2" />
                    {t("button.update_user")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {loading && <p>{t("label.loading_users")}</p>}
            {error && <p className="text-red-500">{error}</p>}

            {/* Results Summary */}
            {users && (
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {t("label.showing")} {paginatedUsers.length} {t("label.of")} {totalItems} {t("label.users_page")}{" "}
                  {currentPage} {t("label.of")} {totalPages})
                  {(searchTerm ||
                    filterStatus !== "All" ||
                    filterRole !== "All" ||
                    filterClient !== "All") && (
                      <span className="ml-2 text-blue-600">
                        {t("label.filtered_from")} {users.length} {t("label.total")}
                      </span>
                    )}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t("message.active")}: {users.filter((u) => u.status === "active").length} |
                  {t("message.blocked")}: {users.filter((u) => u.status === "block").length}
                </div>
              </div>
            )}

            {users && (
              <div className="rounded-md border overflow-hidden">
                <div className="overflow-x-auto">
                  <Table className="min-w-full bg-card  hover:bg-card table-fixed ">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[48px] sticky left-0 bg-background z-10">
                          <Checkbox
                            checked={
                              selectedUsers.length === paginatedUsers.length &&
                              paginatedUsers.length > 0
                            }
                            onCheckedChange={handleSelectAll}
                          />
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 sticky left-12 bg-background z-10 w-[160px]"
                          onClick={() => handleSort("name")}
                        >
                          <span className="hidden sm:inline">{t("label.users_table_name")}</span>
                          <span className="sm:hidden">{t("label.users_table_user")}</span>
                          {sortBy === "name" &&
                            (sortOrder === "asc" ? " ↑" : " ↓")}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 min-w-[100px]"
                          onClick={() => handleSort("role")}
                        >
                          {t("label.users_table_role")}{" "}
                          {sortBy === "role" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 min-w-[120px]"
                          onClick={() => handleSort("client")}
                        >
                          {t("label.users_table_client")}{" "}
                          {sortBy === "client" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="hidden lg:table-cell min-w-[100px]">
                          {t("label.users_table_branch")}
                        </TableHead>
                        <TableHead className="hidden xl:table-cell min-w-[120px]">
                          {t("label.users_table_assign_to")}
                        </TableHead>
                        <TableHead className="min-w-[60px]">{t("label.users_table_ext")}</TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 min-w-[80px]"
                          onClick={() => handleSort("status")}
                        >
                          {t("label.users_table_status")}{" "}
                          {sortBy === "status" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="hidden md:table-cell min-w-[100px]">
                          {t("label.users_table_live_status")}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 min-w-[80px]"
                          onClick={() => handleSort("callsToday")}
                        >
                          <span className="hidden sm:inline">{t("label.users_table_calls_today")}</span>
                          <span className="sm:hidden">{t("label.users_table_calls")}</span>
                          {sortBy === "callsToday" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="hidden lg:table-cell min-w-[100px]">
                          {t("label.calls_this_week")}
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 min-w-[100px]"
                          onClick={() => handleSort("callSuccessRate")}
                        >
                          <span className="hidden sm:inline">
                            {t("label.users_table_success_rate")}
                          </span>
                          <span className="sm:hidden">{t("label.success")}</span>
                          {sortBy === "callSuccessRate" &&
                            (sortOrder === "asc" ? " ↑" : " ↓")}
                        </TableHead>
                        <TableHead className="hidden md:table-cell min-w-[120px]">
                          {t("label.users_table_avg_call_duration")}
                        </TableHead>
                        <TableHead className="w-16 sm:w-[64px] sticky right-0 bg-background z-10">
                          <span className="hidden sm:inline">{t("label.actions_7c8mcj")}</span>
                          <span className="sm:hidden">⋯</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedUsers.map((user) => (
                        <TableRow
                          key={user.id}
                          className={
                            selectedUsers.includes(user.id) ? "bg-muted/50" : ""
                          }
                        >
                          <TableCell className="sticky w-[48px] left-0 bg-background z-10">
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onCheckedChange={(checked) =>
                                handleSelectUser(user.id, checked as boolean)
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                          </TableCell>
                          <TableCell
                            className="font-medium cursor-pointer hover:text-primary sticky left-12 bg-background z-10 w-[160px] truncate"
                            onClick={() => handleUserClick(user)}
                            title={user.name}
                          >
                            {user.name}
                          </TableCell>
                          <TableCell
                            className="max-w-[100px] truncate"
                            title={user.role}
                          >
                            {user.role}
                          </TableCell>
                          <TableCell className="max-w-[120px]">
                            {user.client && user.client.length > 0 ? (
                              <div className="flex flex-wrap gap-1 ">
                                {user.client
                                  .slice(0, 2)
                                  .map((client, index) => (
                                    <Badge
                                      key={index}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {client.length > 8
                                        ? `${client.substring(0, 8)}...`
                                        : client}
                                    </Badge>
                                  ))}
                                {user.client.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{user.client.length - 2}
                                  </Badge>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                {t("label.not_assigned")}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell max-w-[100px] truncate">
                            {branches.find(
                              (branch) => branch.id === Number(user.branchId),
                            )?.name || "Not Assigned"}
                          </TableCell>
                          <TableCell className="hidden xl:table-cell max-w-[120px]">
                            {user.managerIds && user.managerIds.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {user.managerIds
                                  .slice(0, 2)
                                  .map((managerId) => {
                                    const manager = users?.find(
                                      (u) => u.id === managerId,
                                    );
                                    return manager ? (
                                      <Badge
                                        key={managerId}
                                        variant={
                                          manager.role === "manager"
                                            ? "default"
                                            : manager.role === "director"
                                              ? "destructive"
                                              : manager.role === "supervisor"
                                                ? "secondary"
                                                : "outline"
                                        }
                                        className="text-xs"
                                        title={`${manager.name} (${manager.role})`}
                                      >
                                        {manager.name}
                                      </Badge>
                                    ) : null;
                                  })}
                                {user.managerIds.length > 2 && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs"
                                    title={`${user.managerIds.length - 2} more managers`}
                                  >
                                    +{user.managerIds.length - 2} {t("label.more_1zyol")}
                                  </Badge>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground text-xs">
                                  {user.role === "collector" ||
                                    user.role === "team_leader"
                                    ? "Unassigned"
                                    : "N/A"}
                                </span>
                                {(user.role === "collector" ||
                                  user.role === "team_leader") && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 px-2 text-xs"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedUsers([user.id]);
                                        handleAssignUsers();
                                      }}
                                      title={t("button.assign_to_manager")}
                                    >
                                      {t("button.assign")}
                                    </Button>
                                  )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {user.ext ? (
                              <div className="flex items-center justify-center gap-1">
                                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                  {user.ext}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-1 text-xs hidden sm:inline-flex"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditUser(user);
                                  }}
                                  title={t("button.change_extension")}
                                >
                                  {t("button.change")}
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-1">
                                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                  {t("label.no_ext")}
                                </span>
                                {availableExtensions.length > 0 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-1 text-xs text-blue-600 hidden sm:inline-flex"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // Auto-assign the first available extension
                                      const nextExt = availableExtensions[0];
                                      setUsers((prev) =>
                                        prev
                                          ? prev.map((u) =>
                                            u.id === user.id
                                              ? { ...u, ext: nextExt }
                                              : u,
                                          )
                                          : [],
                                      );
                                      toast({
                                        title: t("button.extension_assigned"),
                                        description: `Extension ${nextExt} has been assigned to ${user.name}.`,
                                      });
                                    }}
                                    title={`Assign extension ${availableExtensions[0]}`}
                                  >
                                    {t("button.assign")}
                                  </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${user.status === "active"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                                }`}
                            >
                              {user.status === "active"
                                ? t("message.active")
                                : t("message.blocked")}
                            </span>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-center">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${user.liveStatus === "On Call"
                                  ? "bg-blue-100 text-blue-800"
                                  : user.liveStatus === "Break"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : user.liveStatus === "Available"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                                }`}
                            >
                              {user.liveStatus}
                            </span>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {user.callsToday}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-center">
                            {user.callsThisWeek}
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {user.callSuccessRate}%
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-center">
                            {user.avgCallDuration} {t("label.mins")}
                          </TableCell>
                          <TableCell className="sticky w-[64px] right-0 bg-background z-10">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <DotsHorizontalIcon className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>{t("button.actions")}</DropdownMenuLabel>
                                <DropdownMenuItem
                                  onClick={() => handleUserClick(user)}
                                >
                                  {t("button.view_details")}
                                </DropdownMenuItem>
                                {permissions.includes("manage_users") && (
                                  <DropdownMenuItem
                                    onClick={() => handleEditUser(user)}
                                  >
                                    {t("label.edit_user")}
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => handleResetPassword(user)}
                                >
                                  {t("label.reset_password")}
                                </DropdownMenuItem>
                                {permissions.includes("manage_users") && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(
                                        user.id,
                                        user.status === "active"
                                          ? "block"
                                          : "active",
                                      )
                                    }
                                  >
                                    {user.status === "active"
                                      ? t("button.deactivate")
                                      : t("button.activate")}
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => handleCopyUserId(user.id)}
                                >
                                  {t("label.copy_user_id")}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {permissions.includes("manage_users") && (
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteUser(user)}
                                    className="text-destructive"
                                  >
                                    {t("label.delete_user")}
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Pagination Controls */}
            {users && totalPages > 1 && (
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-2">
                  <Label
                    htmlFor="itemsPerPage"
                    className="text-sm whitespace-nowrap"
                  >
                    {t("label.items_per_page")}
                  </Label>
                  <Select
                    value={itemsPerPage.toString()}
                    onValueChange={handleItemsPerPageChange}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                      <SelectItem value="250">250</SelectItem>
                      <SelectItem value="500">500</SelectItem>
                      <SelectItem value="1000">1000</SelectItem>
                      <SelectItem value="1500">1500</SelectItem>
                      <SelectItem value="2000">2000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="hidden sm:inline-flex"
                  >
                    {t("button.first")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <span className="hidden sm:inline">{t("button.previous")}</span>
                    <span className="sm:hidden">‹</span>
                  </Button>

                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                          className="w-8 h-8 p-0 text-xs"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <span className="hidden sm:inline">{t("button.next")}</span>
                    <span className="sm:hidden">›</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="hidden sm:inline-flex"
                  >
                    {t("button.last_1elrq")}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="hierarchy" className="space-y-4">
            {users && (
              <UserHierarchyTree
                users={users}
                onUpdateUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
                onAssignSubordinate={handleAssignSubordinate}
                onRemoveSubordinate={handleRemoveSubordinate}
              />
            )}
          </TabsContent>
        </Tabs>

        {/* Delete User Dialog */}
        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("label.delete_user")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("label.are_you_sure_you_want_to_delete")} {userToDelete?.name}{t("label.this_action_cannot_be_undone")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDeleteUser}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t("button.label_delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Delete Dialog */}
        <AlertDialog
          open={isBulkDeleteDialogOpen}
          onOpenChange={setIsBulkDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("label.delete_selected_users")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("label.are_you_sure_you_want_to_delete")} {selectedUsers.length} {t("label.selected_user_s_this_action_cannot_be_undone")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmBulkDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t("label.delete_all")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Extension Management Dialog */}
        <Dialog
          open={isBulkExtensionDialogOpen}
          onOpenChange={setIsBulkExtensionDialogOpen}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t("button.manage_extensions")}</DialogTitle>
              <DialogDescription>
                {t("label.manage_extensions_for")} {selectedUsers.length} {t("label.selected_user_s")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Extension Statistics */}
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">
                      {t("label.available_extensions")}
                    </span>
                    <div className="font-medium">
                      {availableExtensions.length}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      {t("label.used_extensions")}
                    </span>
                    <div className="font-medium">{usedExtensions.length}</div>
                  </div>
                </div>
              </div>

              {/* Selected Users with Current Extensions */}
              <div className="max-h-40 overflow-y-auto">
                <h4 className="font-medium mb-2">{t("label.selected_users")}</h4>
                <div className="space-y-1">
                  {selectedUsers.map((userId) => {
                    const user = users?.find((u) => u.id === userId);
                    return user ? (
                      <div
                        key={userId}
                        className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded"
                      >
                        <span>{user.name}</span>
                        <Badge variant={user.ext ? "default" : "secondary"}>
                          {user.ext ? `Ext: ${user.ext}` : "No Extension"}
                        </Badge>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              {/* Action Selection */}
              <div className="space-y-3">
                <Label>{t("label.choose_action")}</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="assign-extensions"
                      name="extension-action"
                      checked={bulkExtensionMode === "assign"}
                      onChange={() => setBulkExtensionMode("assign")}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="assign-extensions" className="text-sm">
                      {t("label.auto_assign_available_extensions")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="clear-extensions"
                      name="extension-action"
                      checked={bulkExtensionMode === "clear"}
                      onChange={() => setBulkExtensionMode("clear")}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="clear-extensions" className="text-sm">
                      {t("label.clear_all_extensions")}
                    </Label>
                  </div>
                </div>
              </div>

              {bulkExtensionMode === "assign" &&
                availableExtensions.length < selectedUsers.length && (
                  <div className="text-sm text-amber-600 bg-amber-50 p-2 rounded">
                    {t("label.only")} {availableExtensions.length} {t("label.extensions_available_for")} {selectedUsers.length} {t("label.users")}
                  </div>
                )}
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsBulkExtensionDialogOpen(false)}
              >
                {t("button.cancel")}
              </Button>
              <Button
                onClick={
                  bulkExtensionMode === "assign"
                    ? handleBulkExtensionAssign
                    : handleBulkExtensionClear
                }
                variant={
                  bulkExtensionMode === "clear" ? "destructive" : "default"
                }
              >
                {bulkExtensionMode === "assign"
                  ? "Assign Extensions"
                  : "Clear Extensions"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* View User Details Dialog */}
        <Dialog
          open={isViewUserDetailsDialogOpen}
          onOpenChange={setIsViewUserDetailsDialogOpen}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <PersonIcon className="h-5 w-5" />
                {t("label.user_details")}
              </DialogTitle>
              <DialogDescription>
                {t("label.update_user_account_details_and_client_assignment")}
              </DialogDescription>
            </DialogHeader>
            <Tabs
              value={editActiveTab}
              onValueChange={setEditActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic" className="flex items-center gap-2">
                  <PersonIcon className="h-4 w-4" />
                  {t("label.basic_info")}
                </TabsTrigger>
                <TabsTrigger
                  value="personal"
                  className="flex items-center gap-2"
                >
                  {t("label.personal")}
                </TabsTrigger>
                <TabsTrigger value="work" className="flex items-center gap-2">
                  {t("label.work_details")}
                </TabsTrigger>
                <TabsTrigger value="client" className="flex items-center gap-2">
                  <HomeIcon className="h-4 w-4" />
                  {t("label.client_and_access")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("label.basic_information")}</CardTitle>
                    <CardDescription>
                      {t("label.essential_user_details_and_system_settings")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-name">{t("label.name")}</Label>
                        <Input
                          id="edit-name"
                          value={selectedUser?.name || ""}
                          placeholder={t("label.enter_full_name")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-role">{t("label.role")}</Label>
                        <Select value={selectedUser?.roleId} disabled={true}>
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_role")} />
                          </SelectTrigger>
                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem value={role.id}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-ext">{t("label.extension")}</Label>
                        <Select value={selectedUser?.ext} disabled={true}>
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_extension_from_dialer")} />
                          </SelectTrigger>
                          <SelectContent>
                            {/* Show current extension if it exists */}
                            {userToEdit?.ext && (
                              <SelectItem
                                key={userToEdit.ext}
                                value={userToEdit.ext}
                              >
                                {t("label.extension")} {userToEdit.ext} {t("label.current")}
                              </SelectItem>
                            )}
                            {/* Show available extensions */}
                            {availableExtensions.length > 0 ? (
                              availableExtensions.map((ext) => (
                                <SelectItem key={ext} value={ext}>
                                  {t("label.extension")} {ext}
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="" disabled>
                                {t("label.no_extensions_available")}
                              </SelectItem>
                            )}
                            {/* Option to clear extension */}
                            <SelectItem value="">{t("label.no_extension")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-status">{t("label.status")}</Label>
                            <Select value={selectedUser?.status} disabled={true}>
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_status")} />
                          </SelectTrigger>
                          <SelectContent>
                                <SelectItem value="active">{t("message.active")}</SelectItem>
                            <SelectItem value="block">{t("message.blocked")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-liveStatus">{t("label.live_status")}</Label>
                        <Select
                          value={selectedUser?.liveStatus}
                          disabled={true}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_live_status")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Available">{t("label.available")}</SelectItem>
                            <SelectItem value="On Call">{t("label.on_call")}</SelectItem>
                            <SelectItem value="Break">{t("label.break")}</SelectItem>
                            <SelectItem value="Offline">{t("label.offline")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-avatar">{t("label.avatar_url")}</Label>
                        <Input
                          id="edit-avatar"
                          value={selectedUser?.avatar}
                          placeholder={t("label.https_example_com_avatar_jpg")}
                          disabled={true}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="personal" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("label.personal_information")}</CardTitle>
                    <CardDescription>
                      {t("label.personal_details_and_emergency_contacts")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-staffNo">{t("label.staff_number")}</Label>
                        <Input
                          id="edit-staffNo"
                          value={selectedUser?.staffNo}
                          placeholder={t("label.enter_staff_number")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-icNumber">{t("label.ic_number")}</Label>
                        <Input
                          id="edit-icNumber"
                          value={selectedUser?.icNumber}
                          placeholder={t("label.enter_ic_number")}
                          disabled={true}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-dateOfBirth">{t("label.date_of_birth")}</Label>
                        <Input
                          id="edit-dateOfBirth"
                          type="date"
                          value={
                            selectedUser?.dateOfBirth
                              ? format(
                                new Date(selectedUser?.dateOfBirth),
                                "yyyy-MM-dd",
                              )
                              : ""
                          }
                          placeholder={t("label.yyyy_mm_dd")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-gender">{t("label.gender")}</Label>
                        <Select value={selectedUser?.gender} disabled={true}>
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_gender")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">{t("label.male")}</SelectItem>
                            <SelectItem value="Female">{t("label.female")}</SelectItem>
                            <SelectItem value="Other">{t("label.other")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-emergencyContactName">
                          {t("label.emergency_contact_name")}
                        </Label>
                        <Input
                          id="edit-emergencyContactName"
                          value={selectedUser?.emergencyContactName}
                          placeholder={t("label.enter_emergency_contact_name")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-emergencyContactNumber">
                          {t("label.emergency_contact_number")}
                        </Label>
                        <Input
                          id="edit-emergencyContactNumber"
                          value={selectedUser?.emergencyContactNumber}
                          placeholder={t("label.enter_emergency_contact_number")}
                          disabled={true}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="work" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("label.work_details")}</CardTitle>
                    <CardDescription>
                      {t("label.professional_information_and_work_related_details")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-officerType">{t("label.officer_type")}</Label>
                        <Input
                          id="edit-officerType"
                          value={selectedUser?.officerType}
                          placeholder={t("label.enter_officer_type")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-designation">{t("label.designation")}</Label>
                        <Input
                          id="edit-designation"
                          value={selectedUser?.designation}
                          placeholder={t("label.enter_designation")}
                          disabled={true}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-legalCode">{t("label.legal_code")}</Label>
                        <Input
                          id="edit-legalCode"
                          value={selectedUser?.legalCode}
                          placeholder={t("label.enter_legal_code")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-contact">{t("label.contact")}</Label>
                        <Input
                          id="edit-contact"
                          value={selectedUser?.contact}
                          placeholder={t("label.enter_contact_information")}
                          disabled={true}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="client" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("label.client_and_access")}</CardTitle>
                    <CardDescription>
                      {t("label.client_assignment_and_system_access_credentials")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-client">{t("label.client_assignment")}</Label>
                          <MultiSelect
                            options={uniqueClients}
                            selected={selectedUser?.client || []}
                            onChange={(selected) =>
                              setEditUser({ ...editUser, client: selected })
                            }
                            placeholder={t("button.select_clients_h58qvq")}
                            onCreateNew={(newClient) => {
                              // Add the new client to the custom clients list so it's available for future use
                              setCustomClients((prev) => [...prev, newClient]);
                              toast({
                                title: t("message.new_client_created"),
                                description: `Client "${newClient}" has been added and is now available for assignment.`,
                              });
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-branchId">
                            {t("label.branch_assignment")}
                          </Label>
                          <Select
                            value={selectedUser?.branchId}
                            disabled={true}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder={t("label.select_branch")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">{t("label.no_branch")}</SelectItem>
                              {branches.map((branch) => (
                                <SelectItem value={String(branch.id)}>
                                  {branch.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-accessLevel">{t("button.access_level")}</Label>
                          <Select
                            value={selectedUser?.accessLevel}
                            disabled={true}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder={t("label.select_access_level")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="User">{t("label.user")}</SelectItem>
                              <SelectItem value="Manager">{t("label.manager")}</SelectItem>
                              <SelectItem value="Admin">{t("label.admin")}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-manager">{t("label.assign_to")}</Label>
                      <div className="space-y-2">
                        <div className="border rounded-md p-2 min-h-[40px] max-h-32 overflow-y-auto">
                          {selectedUser?.managerIds &&
                            selectedUser?.managerIds?.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {selectedUser.managerIds.map((managerId) => {
                                const manager = users?.find(
                                  (u) => u.id === managerId,
                                );
                                return manager ? (
                                  <Badge
                                    key={managerId}
                                    variant="secondary"
                                    className="flex items-center gap-1"
                                  >
                                    {manager.name}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedManagerIds =
                                          selectedUser.managerIds?.filter(
                                            (id) => id !== managerId,
                                          ) || [];
                                        setEditUser({
                                          ...selectedUser,
                                          managerIds: updatedManagerIds,
                                        });
                                      }}
                                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </Badge>
                                ) : null;
                              })}
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">
                              {t("message.no_managers_selected")}
                            </span>
                          )}
                        </div>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.assign_to_role")} />
                          </SelectTrigger>
                          <SelectContent>
                            {users
                              ?.filter(
                                (staff) =>
                                  staff.id !== (userToEdit?.id || "new") &&
                                  !editUser.managerIds?.includes(staff.id) &&
                                  [
                                    "director",
                                    "manager",
                                    "team_leader",
                                    "supervisor",
                                    "collector",
                                  ].includes(staff.role),
                              )
                              .map((staff) => (
                                <SelectItem key={staff.id} value={staff.id}>
                                  {staff.name} ({staff.role})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-login">{t("label.login")}</Label>
                        <Input
                          id="edit-login"
                          value={selectedUser?.login}
                          placeholder={t("label.enter_login_username")}
                          disabled={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-password">{t("label.password")}</Label>
                        <Input
                          id="edit-password"
                          type="password"
                          value={selectedUser?.password}
                          placeholder={t("label.enter_password_min_6_characters")}
                          disabled={true}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>

        {/* Enhanced Assign Users Dialog */}
        <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("label.assign_users_to_managers")}</DialogTitle>
              <DialogDescription>
                {t("label.assign_selected_collectors_and_team_leaders_to_managers_dire")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Selected Users Display */}
              <div className="space-y-3">
                <Label className="text-base font-medium">
                  {t("label.selected_users_to_assign")}
                </Label>
                <div className="space-y-2">
                  {assignableUsers.map((userId) => {
                    const user = users?.find((u) => u.id === userId);
                    if (!user) return null;

                    return (
                      <div
                        key={userId}
                        className="flex items-center space-x-2 text-sm"
                      >
                        <Badge
                          variant={
                            user.role === "collector" ? "default" : "secondary"
                          }
                        >
                          {user.role === "collector"
                            ? "Collector"
                            : "Team Leader"}
                        </Badge>
                        <span>{user.name}</span>
                        {user.managerIds && user.managerIds.length > 0 && (
                          <span className="text-muted-foreground text-xs">
                            {t("label.currently_assigned_to")} {user.managerIds.length}{" "}
                            {t("label.manager")}{user.managerIds.length > 1 ? "s" : ""})
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                {selectedUsers.length > assignableUsers.length && (
                  <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded text-sm text-amber-700">
                    <strong>{t("label.note")}</strong>{" "}
                    {selectedUsers.length - assignableUsers.length} {t("label.selected_user_s_cannot_be_assigned_managers_directors_superv")}
                  </div>
                )}
              </div>

              {/* Manager Selection */}
              <div className="space-y-3">
                <Label className="text-base font-medium">
                  {t("label.select_managers_supervisors_to_assign_to")}
                </Label>

                {availableManagers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <PersonIcon className="mx-auto h-12 w-12 mb-2 opacity-50" />
                    <p>{t("label.no_available_managers_found")}</p>
                    <p className="text-sm">
                      {t("label.create_managers_directors_or_supervisors_first_to_assign_sta")}
                    </p>
                  </div>
                ) : (
                  <>
                    <MultiSelect
                      options={availableManagers.map(
                        (manager) => `${manager.name} (${manager.role})`,
                      )}
                      selected={selectedManagerIds
                        .map((id) => {
                          const manager = availableManagers.find(
                            (m) => m.id === id,
                          );
                          return manager
                            ? `${manager.name} (${manager.role})`
                            : "";
                        })
                        .filter(Boolean)}
                      onChange={(selected) => {
                        const newManagerIds = selected
                          .map((selectedOption) => {
                            const manager = availableManagers.find(
                              (m) => `${m.name} (${m.role})` === selectedOption,
                            );
                            return manager?.id;
                          })
                          .filter(Boolean) as string[];
                        setSelectedManagerIds(newManagerIds);
                      }}
                      placeholder={t("label.select_managers_to_assign_to")}
                    />
                  </>
                )}
              </div>

              {/* Assignment Actions */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAssignDialogOpen(false);
                    setSelectedUsers([]);
                    setSelectedManagerIds([]);
                  }}
                >
                  {t("button.cancel")}
                </Button>
                <Button
                  onClick={confirmAssignUsers}
                  disabled={
                    selectedUsers.length === 0 ||
                    selectedManagerIds.length === 0
                  }
                >
                  {t("button.assign_users")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default UsersPage;