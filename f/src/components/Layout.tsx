import { DebtorSearchResult } from "@/Interfaces/DebtorInterface.ts";
import DashboardAccountCard from "@/components/DashboardAccountCard.tsx";
import Unauthorized from "@/components/Unauthorized.tsx";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_ENDPOINTS } from "@/constants";
import apiClient from "@/lib/api.ts";
import { useDebounce } from "@/lib/utils.ts";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
//import { Socket } from "@/main.tsx";
import { IMessage } from "@/Interfaces/Notification.Interface";
import { useSocket } from "@/contexts/SocketContext.tsx";
import { ApiResponse } from "@/types/api.ts";
import {
  ArrowUpCircle,
  BarChart,
  Bell,
  ChevronDown,
  FileText,
  FolderCog,
  Headphones,
  Languages,
  LogOut,
  LucideIcon,
  Phone,
  PhoneCall,
  PhoneOff,
  Scale,
  Search,
  Settings,
  Shield,
  UserCheck,
  Users
} from "lucide-react";
import { Socket } from 'socket.io-client';
import { useAuth } from "../contexts/AuthContext";
import { isLanguage, Language, useLanguage } from "../contexts/LanguageContext";
import { usePromiseToPay } from "../contexts/PromiseToPayContext";
import { useCollectionNotifications } from "../hooks/useCollectionNotifications";
import { User, UserRole } from "../types/user";
import CallingDialog from "./CallingDialog";
import LogoutDialog from "./LogoutDialog";
import NotificationPanel from "./NotificationPanel";
import SyncStatus from "./SyncStatus";
import { useToast } from "./ui/use-toast";

interface LayoutProps {
  currentUser: User;
  children: React.ReactNode;
}

const rolePermissions = {
  director: {
    canViewReports: true,
    canViewTeamMetrics: true,
    canManageUsers: true,
    canViewAllCalls: true,
    canAccessSettings: true,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Director",
    icon: Shield,
    color: "bg-[#0C2247] text-white",
  },
  manager: {
    canViewReports: true,
    canViewTeamMetrics: true,
    canManageUsers: true,
    canViewAllCalls: true,
    canAccessSettings: false,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Manager",
    icon: BarChart,
    color: "bg-[#0C2247] text-white",
  },
  team_leader: {
    canViewReports: true,
    canViewTeamMetrics: true,
    canManageUsers: false,
    canViewAllCalls: false,
    canAccessSettings: false,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Team Leader",
    icon: UserCheck,
    color: "bg-[#0C2247] text-white",
  },
  supervisor: {
    canViewReports: true,
    canViewTeamMetrics: true,
    canManageUsers: false,
    canViewAllCalls: true, // Assuming supervisors can view all calls
    canAccessSettings: false,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Supervisor",
    icon: UserCheck, // Using the same icon as team_leader for now
    color: "bg-[#0C2247] text-white", // Using a different color
  },
  collector: {
    canViewReports: false,
    canViewTeamMetrics: false,
    canManageUsers: false,
    canViewAllCalls: false,
    canAccessSettings: false,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Collector",
    icon: Headphones,
    color: "bg-[#0C2247] text-white",
  },
  auditor: {
    canViewReports: true,
    canViewTeamMetrics: false,
    canManageUsers: false,
    canViewAllCalls: false,
    canAccessSettings: false,
    canAccessDebtorSearchView: false,
    canAccessPaymentNegotiationTools: false,
    label: "Auditor",
    icon: BarChart,
    color: "bg-[#0C2247] text-white",
  },
  field_agent: {
    canViewReports: false,
    canViewTeamMetrics: false,
    canManageUsers: false,
    canViewAllCalls: false,
    canAccessSettings: false,
    canAccessDebtorSearchView: true,
    canAccessPaymentNegotiationTools: true,
    label: "Field Agent",
    icon: Users,
    color: "bg-[#0C2247] text-white",
  },
};
export default function Layout({ currentUser, children }: LayoutProps) {
  const { language, setLanguage, t } = useLanguage();
  console.log("Layout component rendering",language); // Added console log
  const navigate = useNavigate();
  const location = useLocation();
  const socket = useSocket();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(288); // 288px = w-72 (72 * 4)
  const [isResizing, setIsResizing] = useState(false);
  const { toast } = useToast();

  const { logout } = useAuth();
  const [notifications, setNotifications] = useState<IMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { checkCollectionNotifications, createTestNotifications, createMissedCallsTest } = useCollectionNotifications();
  const [callStatus, setCallStatus] = useState({ isCalling: false, isPaused: false, todayCalls: 0, successRate: 0 });
  const [loadingCallStatus, setLoadingCallStatus] = useState(true);
  const [callStatusError, setCallStatusError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState<DebtorSearchResult[]>([]);
  const socketRef = useRef<Socket | null>(null);
  // Promise-to-Pay and Calling Dialog states
  const [showCallingDialog, setShowCallingDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<{ name: string, phone: string } | null>(null);
  const { addPromise } = usePromiseToPay();

  // Handle sidebar resize
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const newWidth = e.clientX;
      // Constrain width between 200px (min) and 600px (max)
      if (newWidth >= 200 && newWidth <= 600) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isResizing]);

  useEffect(() => {
    const locale = localStorage.getItem("locale");
    if (locale && isLanguage(locale)) {
      setLanguage(locale);
    } else {
      setLanguage("en");
    }
    const fetchCallStatus = async () => {
      // setLoadingCallStatus(true);
      setCallStatusError(null);
      try {
        // Simulate API call to fetch real-time call status
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setCallStatus({
          isCalling: true,
          isPaused: false,
          todayCalls: 28,
          successRate: 75,
        });
      } catch (err) {
        setCallStatusError("Failed to fetch call status.");
      } finally {
        // setLoadingCallStatus(false);
      }
    };

    fetchCallStatus();
    const interval = setInterval(fetchCallStatus, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);
  // Fetch notifications from backend
  const fetchMessages = async () => {
    try {
      const res = await apiClient.get(API_ENDPOINTS.ALL_NOTIFICATIONS);
      console.log("✅ Notifications Response:", res);

      const messagesREC = res.data as IMessage[];

      // Optional: sort newest first
      const sorted = messagesREC.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      const notification = sorted.filter((n: IMessage) => n.cleared === false);
      setNotifications(notification);
      setUnreadCount(sorted.filter((n: IMessage) => n.status !== "read" && n.cleared === false).length);
      // setNotifications(sorted);
      // setUnreadCount(sorted.filter((n: IMessage) => n.status !== "read").length);
    } catch (err) {
      console.error("❌ Failed to fetch messages:", err);
    }
  };


  const markAsRead = async (id: string) => {
    try {
      await apiClient.patch(API_ENDPOINTS.MARK_READ(id));

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: "read" } : n))
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("❌ Error marking notification as read:", error);
    }
  };

  // Main notification logic (real data only, no dummy/test)
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        // Fetch real notifications
        await fetchMessages();

        // Trigger any background check for collections if needed
        checkCollectionNotifications();
      } catch (error) {
        console.error("❌ Error initializing notifications:", error);
      }
    };

    // Run once after mount
    initializeNotifications();

    // Refresh every 5 minutes
    const interval = setInterval(() => {
      checkCollectionNotifications();
      fetchMessages();
    }, 5 * 60 * 1000);

    return () => {
      clearInterval(interval);
    };
  }, [checkCollectionNotifications]);



  // Initialize collection notifications
  //useEffect(() => {
  // const timer = setTimeout(() => {
  //   // Check for real collection notifications
  //   checkCollectionNotifications();

  //   // Add some test collection notifications for demonstration
  //   if (notifications.length === 0) {
  //     createTestNotifications();

  //     // Add missed calls after a short delay
  //     setTimeout(() => {
  //       createMissedCallsTest();
  //     }, 3000);

  //     // Add a welcome message
  //     setTimeout(() => {
  //       addNotification({
  //         type: 'info',
  //         message: 'Collection system initialized. Monitoring for missed calls, callbacks, and PTP schedules.'
  //       });
  //     }, 1000);
  //   }
  // }, 2000);

  // Set up periodic checking for collection notifications
  //   const interval = setInterval(() => {
  //     checkCollectionNotifications();
  //   }, 5 * 60 * 1000); // Check every 5 minutes

  //   return () => {
  //     clearTimeout(timer);
  //     clearInterval(interval);
  //   };
  // }, [addNotification, notifications.length, checkCollectionNotifications, createTestNotifications, createMissedCallsTest]);

  useEffect(() => {
    // Listen for webhook events
    socket.on("call-popup", (data) => {
      console.log("Received webhook event:call-popup data:", data);
    });

    // Example: listen for replies from server
    socket.on("connect", () => {
      console.log("Connected to WebSocket server");
      // socket.emit('client-message', { hello: 'from React' });
    });

    // Example: listen for replies from server
    socket.on("user_online", (data: any) => {
      console.log("Received user_online", data);
    });
    socket.on("batch_import_completed", (data: any) => {
      console.log(`batch_import_completed`,data)
      toast({
        title: t("message.batch_import_completed"),
        description: `Batch import with ID ${data.batchId} has been completed successfully.`,
      });
    });
    socket.on("batch_import_in_progress", (data: any) => {
      console.log(`batch_import_in_progress`,data)
      toast({
        title: t("message.notification"),
        description: `Batch ID ${data.batchId} in progress`,
      });
    });
    socket.on("test_queue_event", (data) => {
      console.log('test_queue_event',data);
      toast({
        title: t("message.test_job"),
        description: `Queue Event test successfully`,
      });
    });
    socket.on("test_ws_event", (data) => {
      console.log('test_ws_event',data);
      toast({
        title: t("message.test_job"),
        description: `WS Event test Successfully`,
      });
    });
    return () => {
      // socket.off("call-popup");
      // socket.off("connect");
      socket?.off();
      socket?.disconnect();
      socketRef.current = null;
    };
  }, []);
  const debtorSearch = async (search: string, pageNumber: number = 1) => {
    if (search == "") {
      setSearchResult([]);
      return;
    }
    const response: ApiResponse = await apiClient.get(
      `${API_ENDPOINTS.ACCOUNT}/all/account?limit=1000&page=${pageNumber}&search=` +
      encodeURIComponent(search),
    );
    if (response.success) {
      setSearchResult(response.data.data);
    }
  };

  const debouncedSearch = useDebounce(debtorSearch, 1000);

  const handleSearch = (search: string) => {
    setSearchTerm(search);
    debouncedSearch(search);
  };

  const getTabFromPath = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "dashboard";
      case "/users-page":
        return "users";
      case "/access-level-page":
        return "access-level";
      case "/all-call-recording":
        return "calls";
      case "/reports-overview":
        return "reports";
      case "/team-management":
        return "team-management";
      case "/settings":
        return "settings";
      case "/debtor-search-view":
        return "debtor-search-view";
      case "/debtor-advanced-search":
        return "debtor-advanced-search";
      case "/messages-view":
        return "messages";
      case "/sms-settings":
        return "sms-settings";
      case "/webphone-settings":
        return "webphone-settings";
      case "/account-management-ai-assistant":
        return "account-management-ai-assistant";
      case "/maintenance":
        return "maintenance";
      case "/maintenance/add-general":
        return "add-general";
      case "/dialer-page":
        return "dialer-page";
      case "/maintenance/add-batch":
        return "add-batch";
      case "/maintenance/import-payment":
        return "import-payment";
      case "/maintenance/import-contact":
        return "import-contact";
      case "/maintenance/import-new-expiry":
        return "import-new-expiry";
      case "/maintenance/import-new-os":
        return "import-new-os";
      case "/maintenance/export-data":
        return "export-data";
      case "/system-logs":
        return "system-logs";
      case "/legal-report":
        return "legal-report";
      case "/case-management":
      case "/legal-documentation":
      case "/legal-cases-documentation":
      case "/legal":
        return "legal";
      case "/document-system":
        return "document-system";
      case "/upgrade":
        return "upgrade";
      case "/payment-history":
        return "payment-history";
      case "/hard-collection":
        return "hard-collection";
      case "/skip-trace":
        return "skip-trace";
      case "/jobsheet":
        return "jobsheet";

      case "/staff-workload":
        return "staff-workload";
      case "/call-log":
        return "call-log";
      case "/report-calls-overview":
        return "report-calls-overview";
      default:
        return "dashboard";
    }
  };

  const getPermissionFromPath = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "view_dashboard";
      case "/users-page":
        return "view_users";
      case "/access-level-page":
        return "view_access_level";
      case "/all-call-recording":
        return "view_call_history";
      case "/reports-overview":
      case "/legal-report":
        return "view_report";
      case "/team-management":
        return "view_team_management";
      case "/settings":
      case "/sms-settings":
      case "/account-management-ai-assistant":
      case "/call-control":
        return "system_settings";
      case "/debtor-search-view":
      case "/debtor-advanced-search":
        return "view_account";
      case "/messages-view":
        return "view_sms_history";
      case "/maintenance":
      case "/maintenance/add-general":
        return "view_maintenance";
      case "/dialer-page":
        return "make_calls";
      case "/maintenance/add-batch":
      case "/maintenance/import-payment":
      case "/maintenance/import-contact":
      case "/maintenance/import-new-expiry":
      case "/maintenance/import-new-os":
        return "import_data";
      case "/maintenance/export-data":
        return "export-data";
      case "/system-logs":
        return "system_monitoring";
      case "/upgrade":
        return "synchronization";
      case "/payment-history":
        return "view_payment";
      case "/hard-collection":
        return "view_hard_collection";
      case "/staff-workload":
        return "view_staff_workload";
      default:
        return true;
    }
  };

  const [activeTab, setActiveTab] = useState(getTabFromPath(location.pathname));
  const [isAuthorized, setIsAuthorized] = useState(true);
  useEffect(() => {
    const tab = getTabFromPath(location.pathname);
    const permission = getPermissionFromPath(location.pathname);
    setActiveTab(tab);
    if (permission === true) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(permissions.includes(permission));
    }

    console.log("location.pathname:", location.pathname, "activeTab:", tab);
  }, [location.pathname]); // Quick Actions handlers
  const handleStartCall = () => {
    toast({
      title: t("message.starting_new_call"),
      description: t("message.redirecting_to_dialer_page"),
    });
    navigate("/dialer-page");
  };

  const handlePredictiveCall = () => {
    toast({
      title: t("message.starting_predictive_call"),
      description: t("message.redirecting_to_dialer_page_with_predictive_mode"),
    });
    navigate("/dialer-page");
  };

  const handleEndCall = () => {
    toast({
      title: t("message.ending_current_call"),
      description: t("message.redirecting_to_active_calls_view"),
    });
    navigate("/active-calls-view");
  };

  // Promise-to-Pay handlers
  const handleCallCustomer = (phoneNumber: string, customerName: string) => {
    setSelectedCustomer({ name: customerName, phone: phoneNumber });
    setShowCallingDialog(true);
  };

  const handleCallComplete = (callData: any) => {
    console.log('Call completed:', callData);

    // If it's a payment promise, add to promises list
    if (callData.disposition === 'payment_promise' && callData.promiseDetails) {
      // Auto-generate follow-up schedule based on promise date
      const promiseDate = new Date(callData.promiseDetails.promiseDate);
      const followUpDates = [];

      // Schedule follow-ups: 1 day after promise, 3 days after, and 7 days after
      followUpDates.push(new Date(promiseDate.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      followUpDates.push(new Date(promiseDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      followUpDates.push(new Date(promiseDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      //
      // const promiseRecord = {
      //   customerName: selectedCustomer?.name || 'Unknown',
      //   phoneNumber: selectedCustomer?.phone || '',
      //   amount: callData.promiseDetails.amount,
      //   promiseDate: callData.promiseDetails.promiseDate,
      //   paymentMethod: callData.promiseDetails.paymentMethod,
      //   assignedStaff: currentUser.name || 'Unknown', // Assign to current staff
      //   followUpDates: followUpDates,
      //   escalationLevel: 1, // Start with level 1
      //   status: 'pending' as const,
      //   remark: callData.remark,
      //   nextFollowUp: followUpDates[0], // First follow-up date
      //   callDuration: callData.duration
      // };
      //
      // addPromise(promiseRecord);

      toast({
        title: t("message.promise_to_pay_recorded"),
        description: `${selectedCustomer?.name} promised $${callData.promiseDetails.amount} by ${new Date(callData.promiseDetails.promiseDate).toLocaleDateString()}`,
      });
    }

    setShowCallingDialog(false);
    setSelectedCustomer(null);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    let path = "/";
    switch (tab) {
      case "dashboard":
        path = "/";
        break;
      case "users":
        path = "/users-page";
        break;
      case "access-level":
        path = "/access-level-page";
        break;
      case "calls":
        path = "/all-call-recording";
        break;
      case "reports":
        path = "/reports-overview";
        break;
      case "team-management":
        path = "/team-management";
        break;
      case "settings":
        path = "/settings";
        break;
      case "debtor-search-view":
        path = "/debtor-search-view";
        break;
      case "debtor-advanced-search":
        path = "/debtor-advanced-search";
        break;
      case "messages":
        path = "/messages-view";
        break;
      case "sms-settings":
        path = "/sms-settings";
        break;
      case "webphone-settings":
        path = "/webphone-settings";
        break;
      case "account-management-ai-assistant":
        path = "/account-management-ai-assistant";
        break;
      case "maintenance":
        path = "/maintenance";
        break;
      case "add-general":
        path = "/maintenance/add-general";
        break;
      case "dialer-page":
        path = "/dialer-page";
        break;
      case "add-batch":
        path = "/maintenance/add-batch";
        break;
      case "import-payment":
        path = "/maintenance/import-payment";
        break;
      case "import-contact":
        path = "/maintenance/import-contact";
        break;
      case "import-new-expiry":
        path = "/maintenance/import-new-expiry";
        break;
      case "import-new-os":
        path = "/maintenance/import-new-os";
        break;
      case "export-data":
        path = "/maintenance/export-data";
        break;
      case "call-control":
        path = "/call-control";
        break;
      case "system-logs":
        path = "/system-logs";
        break;
      case "legal-report":
        path = "/legal-report";
        break;
      case "legal":
      case "legal-documentation":
      case "case-management":
      case "legal-cases-documentation":
        path = "/legal";
        break;
      case "document-system":
        path = "/document-system";
        break;
      case "upgrade":
        path = "/upgrade";
        break;
      case "payment-history":
        path = "/payment-history";
        break;
      case "hard-collection":
        path = "/hard-collection";
        break;
      case "skip-trace":
        path = "/skip-trace";
        break;
      case "jobsheet":
        path = "/jobsheet";
        break;

      case "staff-workload":
        path = "/staff-workload";
        break;
      case "call-log":
        path = "/call-log";
        break;
      case "report-calls-overview":
        path = "/report-calls-overview";
        break;
      default:
        path = "/";
    }
    navigate(path);
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t("label.loading_user_data")}</p>
        </div>
      </div>
    );
  }
  const defaultRoles: string[] = Object.keys(rolePermissions);
  const userRole: UserRole = defaultRoles.includes(currentUser.role as UserRole)
    ? (currentUser.role as UserRole)
    : "supervisor";
  const userPermissions = rolePermissions[userRole];
  const permissions: string[] = currentUser.permissions || [];
  const RoleIcon: LucideIcon = userPermissions?.icon || UserCheck;
  const roleName: string =
    currentUser.role.slice(0, 1).toUpperCase() + currentUser.role.slice(1);
  const roleColor: string =
    userPermissions?.color || "bg-gray-100 text-gray-800";
  const getLanguageLabel = (lang: Language) => {
    switch (lang) {
      case "en":
        return "English";
      case "ru":
        return "Русский";
      case "uz":
        return "O'zbek";
      default:
        return "English";
    }
  };

  return (
    <>
      {isAuthorized ? (
        <div className="flex min-h-screen w-full flex-col bg-transparent relative z-20">
          {/* Header */}
          <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background px-6 shadow-sm flex-shrink-0">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-extrabold text-[#17d1d3]">{t("label.coll_pro")}</h1>
              <span className="text-base text-gray-500 dark:text-gray-400 hidden md:inline">
                {t("label.header_subtitle")}
              </span>
            </div>

            <div className="relative ml-auto flex-grow max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                placeholder={t("label.debtor_placeholder")}
                className="w-full rounded-full bg-gray-100 dark:bg-gray-700 pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            {/*  <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              onClick={() => console.log("Notifications button clicked")}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-800"></span>
            </Button> */}

            {/* <NotificationPopup userId={currentUser.id} /> */}

            {/* <NotificationPopup userId={Number(1).toString()} />  */}

            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full"
              onClick={() => setIsNotificationPanelOpen(!isNotificationPanelOpen)}
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center border border-slate-50 dark:border-slate-900 font-medium">
                  {notifications.length > 99 ? '99+' : notifications.length}
                </span>
              )}
            </Button>

            {/* Sync Status */}
            <SyncStatus />

            <Select
              value={String(language)}
              onValueChange={(value: Language) => {
                setLanguage(value);
                localStorage.setItem("locale", value);
              }}
            >
              <SelectTrigger className="w-36 border-slate-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-md">
                <Languages className="h-4 w-4 mr-2 text-gray-500 dark:text-gray-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background border-slate-200 dark:border-slate-800">
                <SelectItem value="en">{t("label.english")}</SelectItem>
                <SelectItem value="ru">Русский</SelectItem>
                <SelectItem value="uz">{t("label.uzbek")}</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center space-x-4">
              {/*<Select
            value={currentUser.role}
            onValueChange={(value: UserRole) => {
              console.log("User role changed to:", value);
            }}
          >
            <SelectTrigger className="w-44 border-slate-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-md">
              <SelectValue placeholder={t("label.placeholder_select_role")} />
            </SelectTrigger>
            <SelectContent className="bg-background border-slate-200 dark:border-slate-800">
              <SelectItem value="director">{t("label.director")}</SelectItem>
              <SelectItem value="manager">{t("label.manager")}</SelectItem>
              <SelectItem value="team_leader">
                {t("label.team_leader")}
              </SelectItem>
              <SelectItem value="collector">
                {t("label.collector")}
              </SelectItem>
              <SelectItem value="auditor">
                {t("label.auditor")}
              </SelectItem>
            </SelectContent>
          </Select>*/}
              <div
                className="flex items-center space-x-3 cursor-pointer p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                onClick={() => console.log("User profile clicked")}
              >
                <Avatar className="h-9 w-9 border-2 border-primary">
                  <AvatarImage src={currentUser.avatar} alt={t("label.user")} />
                  <AvatarFallback>{t("label.op")}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    {currentUser.name}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleColor}`}
                  >
                    <RoleIcon className="w-3 h-3 mr-1" />
                    {roleName}
                  </Badge>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                onClick={() => setIsLogoutDialogOpen(true)}
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <div className="flex flex-1 relative">
            {/* Sidebar */}
            <aside
              className={`fixed inset-y-0 left-0 z-40 flex h-full flex-col border-r border-slate-200 dark:border-slate-800 bg-background transition-none md:static group relative`}
              style={{
                width: isSidebarOpen ? `${sidebarWidth}px` : "0px",
                minWidth: isSidebarOpen ? `${sidebarWidth}px` : "0px",
                overflow: "hidden",
                overflowY: "auto",
              }}
            >
              <div className="flex h-16 items-center border-b border-slate-200 dark:border-slate-800 px-6 lg:h-[64px] lg:px-6">
                <h3 className={`text-base font-semibold text-foreground ${isSidebarOpen ? "" : "md:hidden"}`}>
                  {t("button.access_level")}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="ml-auto md:hidden"
                >
                  {isSidebarOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M15 18l-6-6 6-6" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M9 18l6-6-6-6" /></svg>
                  )}
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-4">
                <nav className="grid items-start gap-2 text-sm font-medium lg:px-4">
                  <Badge
                    className={`${roleColor} w-full justify-center mb-6 py-1.5 text-sm rounded-md`}
                  >
                    <RoleIcon className="w-4 h-4 mr-2" />
                    {roleName}
                  </Badge>
                  {permissions.includes("view_dashboard") && (
                    <Button
                      variant={activeTab === "dashboard" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "dashboard" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("dashboard")}
                    >
                      <Users className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.dashboard_title")}</span>
                    </Button>
                  )}

                  {permissions.includes("view_users") && (
                    <Button
                      variant={activeTab === "users" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "users" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("users")}
                    >
                      <Users className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.users")}</span>
                    </Button>
                  )}
                  {permissions.includes("manage_users") && (
                    <Button
                      variant={activeTab === "access-level" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "access-level" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("access-level")}
                    >
                      <Users className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.access_level")}</span>
                    </Button>
                  )}
                  <Button
                    variant={activeTab === "calls" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "calls" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("calls")}
                  >
                    <Phone className="mr-3 h-4 w-4" />
                    <span
                      className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}
                    >
                      {permissions.includes("view_call_history")
                        ? t("button.all_calls")
                        : t("button.my_calls")}
                    </span>
                  </Button>
                  <Button
                    variant={activeTab === "call-log" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "call-log" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("call-log")}
                  >
                    <Phone className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.call_log")}</span>
                  </Button>
                  <Button
                    variant={activeTab === "call-control" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "call-control" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("call-control")}
                  >
                    <Phone className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.call_control")}</span>
                  </Button>
                  <Button
                    variant={activeTab === "staff-workload" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "staff-workload" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("staff-workload")}
                  >
                    <Users className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.staff_workload")}</span>
                  </Button>
                  {permissions.includes("view_report") && (
                    <>
                      <Button
                        variant={activeTab === "reports" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "reports" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("reports")}
                      >
                        <BarChart className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("label.reports_overview")}</span>
                      </Button>
                      <Button
                        variant={activeTab === "report-calls-overview" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "report-calls-overview" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("report-calls-overview")}
                      >
                        <BarChart className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.report_call_overview")}</span>
                      </Button>
                      <Button
                        variant={activeTab === "legal" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "legal" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("legal")}
                      >
                        <Scale className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.legal_management")}</span>
                      </Button>
                      {/*<Button
                        variant={activeTab === "document-system" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "document-system" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("document-system")}
                      >
                        <FileText className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>Document System</span>
                      </Button>*/}
                    </>
                  )}
                  <Button
                    variant={activeTab === "payment-history" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "payment-history" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("payment-history")}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 h-4 w-4"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.payment_history")}</span>
                  </Button>
                  {permissions.includes("view_team_management") && (
                    <Button
                      variant={activeTab === "team-management" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "team-management" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("team-management")}
                    >
                      <Users className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.team_management")}</span>
                    </Button>
                  )}
                  {permissions.includes("view_hard_collection") && (
                    <Button
                      variant={activeTab === "hard-collection" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "hard-collection" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("hard-collection")}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 h-4 w-4"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9,22 9,12 15,12 15,22" /></svg>
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.hard_collection")}</span>
                    </Button>
                  )}
                  {permissions.includes("system_settings") && (
                    <Button
                      variant={activeTab === "settings" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "settings" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("settings")}
                    >
                      <Settings className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.system_settings")}</span>
                    </Button>
                  )}
                  {permissions.includes("view_account") && (
                    <Button
                      variant={activeTab === "debtor-search-view" ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "debtor-search-view" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                      onClick={() => handleTabChange("debtor-search-view")}
                    >
                      <Users className="mr-3 h-4 w-4" />
                      <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.debtor_search_view")}</span>
                    </Button>
                  )}
                  <Button
                    variant={activeTab === "skip-trace" ? "default" : "ghost"}
                    className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "skip-trace" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    onClick={() => handleTabChange("skip-trace")}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 h-4 w-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><circle cx="9" cy="10" r="1" /><circle cx="12" cy="10" r="1" /><circle cx="15" cy="10" r="1" /></svg>
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.skip_trace")}</span>
                  </Button>
                  {permissions.includes('view_sms_history') && (
                      <Button
                          variant={activeTab === "messages" ? "default" : "ghost"}
                          className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "messages" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                          onClick={() => handleTabChange("messages")}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 h-4 w-4"><path d="M21.5 12H17c-2.76 0-5-2.24-5-5V2.5M22 7V2L17 7M2 17V22L7 17M2.5 12H7c2.76 0 5 2.24 5 5V21.5M12 12l-4 4-4-4" /></svg>
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.messages")}</span>
                      </Button>
                  )}
                  {permissions.includes("system_settings") && (
                    <>

                      <Button
                        variant={activeTab === "sms-settings" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "sms-settings" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("sms-settings")}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 h-4 w-4"><path d="M21.5 12H17c-2.76 0-5-2.24-5-5V2.5M22 7V2L17 7M2 17V22L7 17M2.5 12H7c2.76 0 5 2.24 5 5V21.5M12 12l-4 4-4-4" /></svg>
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.sms_settings")}</span>
                      </Button>
                      <Button
                        variant={activeTab === "webphone-settings" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "webphone-settings" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("webphone-settings")}
                      >
                        <Headphones className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.webphone_settings")}</span>
                      </Button>
                      <Button
                        variant={activeTab === "account-management-ai-assistant" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "account-management-ai-assistant" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("account-management-ai-assistant")}
                      >
                        <Settings className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.account_management_ai_assistant")}</span>
                      </Button>

                      <Button
                        variant={activeTab === "maintenance" ? "default" : "ghost"}
                        className={`w-full justify-start mb-1 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "maintenance" ? "bg-[#0C2247] text-white hover:bg-[#0C2247]/90" : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                        onClick={() => handleTabChange("maintenance")}
                      >
                        <FolderCog className="mr-3 h-4 w-4" />
                        <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.maintenance")}</span>
                      </Button>
                    </>
                  )}
                </nav>
              </div>

              <div className="mt-auto p-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className={`text-sm font-semibold mb-3 text-white ${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>
                  {t("label.calls")} {t("label.status")}
                </h3>
                <Card className="mb-4 bg-background border-slate-200 dark:border-slate-700 shadow-sm">
                  <CardContent className="p-4">
                    {loadingCallStatus && <p className="text-white">{t("label.loading_call_status")}</p>}
                    {callStatusError && <p className="text-red-500">{callStatusError}</p>}
                    {!loadingCallStatus && !callStatusError && (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-foreground">{t("label.status")}</span>
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${callStatus.isCalling ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"}`}
                          >
                            {callStatus.isCalling ? t("label.available") : t("label.offline")}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-foreground">{t("label.campaigns_stats_today_calls")}</span>
                          <span className="font-semibold text-foreground">{callStatus.todayCalls}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-foreground">{t("label.success_rate")}</span>
                          <span className="font-semibold text-foreground">{callStatus.successRate}%</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <h3 className={`text-sm font-semibold mb-3 text-foreground ${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("label.quick_actions")}</h3>
                <div className="space-y-2 mb-4">
                  <Button variant="outline" className="w-full justify-start text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg px-4 py-2" onClick={handleStartCall}>
                    <Phone className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.start_call")}</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg px-4 py-2" onClick={handlePredictiveCall}>
                    <PhoneCall className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.predictive_call")}</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg px-4 py-2" onClick={handleEndCall}>
                    <PhoneOff className="mr-3 h-4 w-4" />
                    <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.calls_actions_end_call")}</span>
                  </Button>
                </div>

                <Button
                  variant={activeTab === "upgrade" ? "default" : "ghost"}
                  className={`w-full justify-start mb-4 px-4 py-2 rounded-lg transition-colors duration-200 ${activeTab === "upgrade" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                  onClick={() => handleTabChange("upgrade")}
                >
                  <ArrowUpCircle className="mr-3 h-4 w-4" />
                  <span className={`${isSidebarOpen ? "" : "md:hidden group-hover:inline"}`}>{t("button.upgrade_plan")}</span>
                </Button>
                <Card className="bg-primary/10 border-primary/20 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 text-primary">{t("label.daily_target")}</h4>
                    <div className="flex items-center justify-between text-gray-700 dark:text-gray-200">
                      <span className="text-sm">24/30 {t("label.calls")}</span>
                      <span className="text-sm font-semibold">80%</span>
                    </div>
                    <div className="w-full h-2.5 bg-primary/20 rounded-full mt-3">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: "80%" }}
                      ></div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </aside>

            {/* Resize Handle - Outside Sidebar */}
            {isSidebarOpen && (
              <div
                onMouseDown={() => setIsResizing(true)}
                className="hidden md:block w-1 cursor-col-resize bg-slate-300 dark:bg-slate-600 hover:bg-blue-500 dark:hover:bg-blue-400 transition-colors duration-200 h-full flex-shrink-0"
                style={{
                  userSelect: "none",
                  touchAction: "none",
                }}
              />
            )}

            {/* Main Workspace */}
            <main className={`flex-1 p-6 sm:px-8 sm:py-6 overflow-auto transition-all duration-300 ease-in-out container mx-auto relative z-10 `}>
              <div className="flex justify-between items-center mb-8">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="mr-4 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full"
                >
                  {isSidebarOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M15 18l-6-6 6-6" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M9 18l6-6-6-6" /></svg>
                  )}
                </Button>

              </div>
              {searchTerm.length > 0 ? (
                searchResult.length > 0 ? (
                  searchResult.map((account, index) => (
                    <>
                      <DashboardAccountCard
                        key={account.recordNo}
                        customer={account}
                        totalDebtAmount={account.debtAmount}
                        riskInfo={{
                          level: "Low",
                          color: "success",
                        }}
                      />
                    </>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-gray-300">
                    {t("label.no_results")}
                  </p>
                )
              ) : (
                //
                children
              )}
            </main>
          </div>

          <LogoutDialog
            isOpen={isLogoutDialogOpen}
            onClose={() => setIsLogoutDialogOpen(false)}
            onLogout={async (reason, comment) => {
              try {
                await logout(reason, comment);
                setIsLogoutDialogOpen(false);
              } catch (error) {
                console.error("Logout error:", error);
                // Dialog will handle error display
              }
            }}
          />
          <NotificationPanel
            isOpen={isNotificationPanelOpen}
            onClose={() => setIsNotificationPanelOpen(false)}
          />

          {/* Enhanced Calling Dialog with Promise-to-Pay */}
          <CallingDialog
            isOpen={showCallingDialog}
            onClose={() => {
              setShowCallingDialog(false);
              setSelectedCustomer(null);
            }}
            contactName={selectedCustomer?.name || ''}
            phoneNumber={selectedCustomer?.phone || ''}
            onCallComplete={handleCallComplete}
          />
        </div>
      ) : (
        <Unauthorized />
      )}
    </>
  );
}
