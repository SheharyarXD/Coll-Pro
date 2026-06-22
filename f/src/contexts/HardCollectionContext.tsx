import { useToast } from "@/components/ui/use-toast";
import { usePredictiveSettings } from "@/contexts/PredictiveSettingsContext";
import { useHardCollection } from "@/hooks/useHardCollection";
import { formatLocalISODate } from "@/lib/utils";
import type { AccountSearchResult } from "@/services/accountService";
import { caseService } from "@/services/caseService";
import {
  CallFilters,
  CaseFilters,
  FieldFilters,
  FieldTaskFormData,
  FieldVisitTask,
  HardCollectionCase,
  MakeCallForm,
  PhoneCall as PhoneCallType,
} from "@/types/hardCollection";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { useLanguage } from "./LanguageContext";

// Constants
export const ITEMS_PER_PAGE = 10;
export const AUTO_REFRESH_INTERVAL = 30000;
export const MOBILE_SYNC_INTERVAL = 10000;
export const CALL_QUALITY_CHECK_INTERVAL = 5000;

const parseNumberSafely = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toCasePriority = (value?: string): HardCollectionCase["priority"] => {
  const normalized = (value ?? "").toLowerCase().trim();
  const allowed: HardCollectionCase["priority"][] = [
    "low",
    "medium",
    "high",
    "urgent",
  ];
  return allowed.includes(normalized as HardCollectionCase["priority"])
    ? (normalized as HardCollectionCase["priority"])
    : "medium";
};

const getAccountIdFromResult = (
  account: AccountSearchResult,
): number | null => {
  const candidate =
    account.raw?.recordNo ?? account.raw?.id ?? account.raw?.accountId ?? account.id;
  return parseNumberSafely(candidate);
};

const buildCasePayloadFromAccount = (
  account: AccountSearchResult,
): Partial<HardCollectionCase> | null => {
  const accountId = getAccountIdFromResult(account);
  if (accountId === null) return null;

  const originalAmount =
    parseNumberSafely(
      account.raw?.totalAmount ??
        account.raw?.debtAmount ??
        account.raw?.totalDebt ??
        account.currentBalance,
    ) ?? 0;
  const currentBalance =
    parseNumberSafely(
      account.raw?.overdueDebt ??
        account.raw?.currentBalance ??
        account.currentBalance ??
        originalAmount,
    ) ?? originalAmount;
  const daysPastDue = Math.max(
    0,
    Math.floor(
      parseNumberSafely(
        account.raw?.daysOverdue ??
          account.raw?.daysOfLateDebt ??
          account.raw?.daysLate ??
          0,
      ) ?? 0,
    ),
  );
  const priority = toCasePriority(account.raw?.priority ?? account.priority);
  const lastPaymentDate = account.raw?.lastPaymentDate
    ? new Date(account.raw.lastPaymentDate).toISOString()
    : undefined;

  return {
    accountId,
    originalAmount,
    currentBalance,
    daysPastDue,
    priority,
    lastPaymentDate,
    debtorName: account.debtorName,
    debtorPhone: account.phone,
    debtorAddress: account.region ?? account.raw?.address,
  };
};

const deduplicateAccountsById = (
  accounts: AccountSearchResult[],
): AccountSearchResult[] => {
  const map = new Map<number, AccountSearchResult>();
  for (const account of accounts) {
    const accountId = getAccountIdFromResult(account);
    if (accountId === null) continue;
    if (!map.has(accountId)) {
      map.set(accountId, account);
    }
  }
  return Array.from(map.values());
};

// Interfaces
export interface MobileDeviceStatus {
  isConnected: boolean;
  batteryLevel: number;
  signalStrength: number;
  gpsEnabled: boolean;
  networkType: "wifi" | "4g" | "3g" | "2g" | "offline";
  lastSync: Date | null;
  pendingSync: number;
  deviceId: string;
  appVersion: string;
}

export interface CallQualityMetrics {
  signalStrength: number;
  audioQuality: number;
  latency: number;
  packetLoss: number;
  jitter: number;
  mos: number;
}

export interface ProfessionalFeatures {
  voiceRecording: boolean;
  callAnalytics: boolean;
  realTimeTranscription: boolean;
  sentimentAnalysis: boolean;
  complianceMonitoring: boolean;
  qualityScoring: boolean;
  automaticFollowUp: boolean;
  smartRouting: boolean;
  predictiveDialing: boolean;
  workflowAutomation: boolean;
}

export interface NotificationSettings {
  sound: boolean;
  desktop: boolean;
  mobile: boolean;
  email: boolean;
  sms: boolean;
}

// State interface
export interface HardCollectionState {
  // UI State
  autoRefresh: boolean;
  professionalMode: boolean;
  showAdvancedFeatures: boolean;
  showMobileStatus: boolean;
  showCallQuality: boolean;

  // Phone control states
  isRecording: boolean;
  isMuted: boolean;
  volume: number;
  callQuality: CallQualityMetrics;

  // Mobile device status
  mobileStatus: MobileDeviceStatus;

  // Professional features
  professionalFeatures: ProfessionalFeatures;

  // Selection states
  selectedCases: string[];
  selectAll: boolean;
  // Global selection helpers (Gmail-style)
  allResultsSelected: boolean;
  selectionExceptions: string[]; // ids explicitly deselected when all-results is on
  selectedFieldTasks: string[];

  // Filter states
  caseFilters: CaseFilters;
  callFilters: CallFilters;
  fieldFilters: FieldFilters;

  // Pagination
  currentPage: number;

  // Modal states
  selectedCase: HardCollectionCase | null;
  selectedCall: PhoneCallType | null;
  selectedFieldTask: any;
  showCaseDetails: boolean;
  showCallDetails: boolean;
  showFieldTaskDetails: boolean;
  showEditDialog: boolean;
  showMakeCall: boolean;
  showCreateFieldTask: boolean;
  showEditFieldTask: boolean;
  showCaseAssignment: boolean;
  showJobSheet: boolean;
  showShareOptions: boolean;

  // Form states
  makeCallForm: MakeCallForm;
  fieldTaskFormData: FieldTaskFormData;

  // Notifications
  notifications: any[];
  unreadNotifications: number;
  notificationSettings: NotificationSettings;

  // Advanced features
  advancedSearch: boolean;
  savedSearches: string[];
  quickFilters: string[];
  customViews: string[];
}

// Action types
export type HardCollectionAction =
  | { type: "SET_AUTO_REFRESH"; payload: boolean }
  | { type: "SET_PROFESSIONAL_MODE"; payload: boolean }
  | { type: "SET_SHOW_ADVANCED_FEATURES"; payload: boolean }
  | { type: "SET_SHOW_MOBILE_STATUS"; payload: boolean }
  | { type: "SET_SHOW_CALL_QUALITY"; payload: boolean }
  | { type: "SET_RECORDING"; payload: boolean }
  | { type: "SET_MUTED"; payload: boolean }
  | { type: "SET_VOLUME"; payload: number }
  | { type: "UPDATE_CALL_QUALITY"; payload: Partial<CallQualityMetrics> }
  | { type: "UPDATE_MOBILE_STATUS"; payload: Partial<MobileDeviceStatus> }
  | {
      type: "UPDATE_PROFESSIONAL_FEATURES";
      payload: Partial<ProfessionalFeatures>;
    }
  | { type: "SET_SELECTED_CASES"; payload: string[] }
  | { type: "SET_SELECT_ALL"; payload: boolean }
  | { type: "SET_ALL_RESULTS_SELECTED"; payload: boolean }
  | { type: "SET_SELECTION_EXCEPTIONS"; payload: string[] }
  | { type: "CLEAR_SELECTIONS" }
  | { type: "SET_CASE_FILTERS"; payload: Partial<CaseFilters> }
  | { type: "SET_CALL_FILTERS"; payload: Partial<CallFilters> }
  | { type: "SET_FIELD_FILTERS"; payload: Partial<FieldFilters> }
  | { type: "SET_CURRENT_PAGE"; payload: number }
  | { type: "SET_SELECTED_CASE"; payload: HardCollectionCase | null }
  | { type: "SET_SELECTED_CALL"; payload: PhoneCallType | null }
  | { type: "SET_SHOW_CASE_DETAILS"; payload: boolean }
  | { type: "SET_SHOW_CALL_DETAILS"; payload: boolean }
  | { type: "SET_SHOW_MAKE_CALL"; payload: boolean }
  | { type: "SET_MAKE_CALL_FORM"; payload: Partial<MakeCallForm> }
  | { type: "RESET_MAKE_CALL_FORM" }
  | { type: "ADD_NOTIFICATION"; payload: any }
  | { type: "SET_UNREAD_NOTIFICATIONS"; payload: number }
  | {
      type: "UPDATE_NOTIFICATION_SETTINGS";
      payload: Partial<NotificationSettings>;
    }
  | { type: "SET_SHOW_CASE_ASSIGNMENT"; payload: boolean }
  | {
      type: "ASSIGN_CASES";
      payload: { caseIds: string[]; assigneeId: string; notes?: string };
    }
  | { type: "SET_SELECTED_FIELD_TASK"; payload: any }
  | { type: "SET_SHOW_FIELD_TASK_DETAILS"; payload: boolean }
  | { type: "SET_SHOW_CREATE_FIELD_TASK"; payload: boolean }
  | { type: "SET_FIELD_TASK_FORM_DATA"; payload: Partial<FieldTaskFormData> }
  | { type: "RESET_FIELD_TASK_FORM" }
  | { type: "SET_SHOW_EDIT_FIELD_TASK"; payload: boolean }
  | { type: "SET_SELECTED_FIELD_TASKS"; payload: string[] }
  | { type: "SET_SHOW_JOB_SHEET"; payload: boolean }
  | { type: "SET_SHOW_SHARE_OPTIONS"; payload: boolean };

// Initial state
const initialState: HardCollectionState = {
  autoRefresh: false,
  professionalMode: true,
  showAdvancedFeatures: false,
  showMobileStatus: true,
  showCallQuality: true,

  isRecording: false,
  isMuted: false,
  volume: 80,
  callQuality: {
    signalStrength: 85,
    audioQuality: 92,
    latency: 45,
    packetLoss: 0.2,
    jitter: 12,
    mos: 4.2,
  },

  mobileStatus: {
    isConnected: true,
    batteryLevel: 78,
    signalStrength: 85,
    gpsEnabled: true,
    networkType: "wifi",
    lastSync: new Date(),
    pendingSync: 0,
    deviceId: "DEVICE_001",
    appVersion: "2.1.4",
  },

  professionalFeatures: {
    voiceRecording: true,
    callAnalytics: true,
    realTimeTranscription: false,
    sentimentAnalysis: true,
    complianceMonitoring: true,
    qualityScoring: true,
    automaticFollowUp: true,
    smartRouting: true,
    predictiveDialing: false,
    workflowAutomation: true,
  },

  selectedCases: [],
  selectAll: false,
  allResultsSelected: false,
  selectionExceptions: [],
  selectedFieldTasks: [],

  caseFilters: {
    searchTerm: "",
    statusFilter: "all",
    priorityFilter: "all",
    stageFilter: "all",
    collectorFilter: "all",
    region: "",
    district: "",
  },

  callFilters: {
    callStatusFilter: "all",
    agentFilter: "all",
    callTypeFilter: "all",
  },

  fieldFilters: {
    fieldSearchTerm: "",
    fieldStatusFilter: "all",
    fieldAgentFilter: "all",
    fieldPriorityFilter: "all",
    fieldDateFilter: "today",
  },

  currentPage: 1,

  selectedCase: null,
  selectedCall: null,
  selectedFieldTask: null,
  showCaseDetails: false,
  showCallDetails: false,
  showFieldTaskDetails: false,
  showEditDialog: false,
  showMakeCall: false,
  showCreateFieldTask: false,
  showEditFieldTask: false,
  showCaseAssignment: false,
  showJobSheet: false,
  showShareOptions: false,

  makeCallForm: {
    phoneNumber: "",
    caseId: "",
    debtorName: "",
    priority: "medium",
    notes: "",
  },

  fieldTaskFormData: {
    priority: "medium",
    visitType: "collection",
    scheduledDate: formatLocalISODate(),
    scheduledTime: "09:00",
    estimatedDuration: 30,
  },

  notifications: [],
  unreadNotifications: 0,
  notificationSettings: {
    sound: true,
    desktop: true,
    mobile: true,
    email: false,
    sms: false,
  },

  advancedSearch: false,
  savedSearches: [],
  quickFilters: ["high_priority", "overdue", "no_contact"],
  customViews: ["my_cases", "urgent_today", "follow_up_required"],
};

// Reducer
function hardCollectionReducer(
  state: HardCollectionState,
  action: HardCollectionAction,
): HardCollectionState {
  switch (action.type) {
    case "SET_AUTO_REFRESH":
      return { ...state, autoRefresh: action.payload };

    case "SET_PROFESSIONAL_MODE":
      return { ...state, professionalMode: action.payload };

    case "SET_SHOW_ADVANCED_FEATURES":
      return { ...state, showAdvancedFeatures: action.payload };

    case "SET_SHOW_MOBILE_STATUS":
      return { ...state, showMobileStatus: action.payload };

    case "SET_SHOW_CALL_QUALITY":
      return { ...state, showCallQuality: action.payload };

    case "SET_RECORDING":
      return { ...state, isRecording: action.payload };

    case "SET_MUTED":
      return { ...state, isMuted: action.payload };

    case "SET_VOLUME":
      return { ...state, volume: action.payload };

    case "UPDATE_CALL_QUALITY":
      return {
        ...state,
        callQuality: { ...state.callQuality, ...action.payload },
      };

    case "UPDATE_MOBILE_STATUS":
      return {
        ...state,
        mobileStatus: { ...state.mobileStatus, ...action.payload },
      };

    case "UPDATE_PROFESSIONAL_FEATURES":
      return {
        ...state,
        professionalFeatures: {
          ...state.professionalFeatures,
          ...action.payload,
        },
      };

    case "SET_SELECTED_CASES":
      return { ...state, selectedCases: action.payload };

    case "SET_SELECT_ALL":
      return { ...state, selectAll: action.payload };

    case "SET_ALL_RESULTS_SELECTED":
      return {
        ...state,
        allResultsSelected: action.payload,
        // when switching to all-results mode, keep explicit selections but they won't be used for counts
      };

    case "SET_SELECTION_EXCEPTIONS":
      return { ...state, selectionExceptions: action.payload };

    case "CLEAR_SELECTIONS":
      return {
        ...state,
        selectedCases: [],
        selectAll: false,
        allResultsSelected: false,
        selectionExceptions: [],
      };

    case "SET_CASE_FILTERS":
      return {
        ...state,
        caseFilters: { ...state.caseFilters, ...action.payload },
      };

    case "SET_CALL_FILTERS":
      return {
        ...state,
        callFilters: { ...state.callFilters, ...action.payload },
      };

    case "SET_FIELD_FILTERS":
      return {
        ...state,
        fieldFilters: { ...state.fieldFilters, ...action.payload },
      };

    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };

    case "SET_SELECTED_CASE":
      return { ...state, selectedCase: action.payload };

    case "SET_SELECTED_CALL":
      return { ...state, selectedCall: action.payload };

    case "SET_SHOW_CASE_DETAILS":
      return { ...state, showCaseDetails: action.payload };

    case "SET_SHOW_CALL_DETAILS":
      return { ...state, showCallDetails: action.payload };

    case "SET_SHOW_MAKE_CALL":
      return { ...state, showMakeCall: action.payload };

    case "SET_MAKE_CALL_FORM":
      return {
        ...state,
        makeCallForm: { ...state.makeCallForm, ...action.payload },
      };

    case "RESET_MAKE_CALL_FORM":
      return {
        ...state,
        makeCallForm: {
          phoneNumber: "",
          caseId: "",
          debtorName: "",
          priority: "medium",
          notes: "",
        },
      };

    case "ADD_NOTIFICATION":
      return {
        ...state,
        notifications: [action.payload, ...state.notifications.slice(0, 49)],
      };

    case "SET_UNREAD_NOTIFICATIONS":
      return { ...state, unreadNotifications: action.payload };

    case "UPDATE_NOTIFICATION_SETTINGS":
      return {
        ...state,
        notificationSettings: {
          ...state.notificationSettings,
          ...action.payload,
        },
      };

    case "SET_SHOW_CASE_ASSIGNMENT":
      return { ...state, showCaseAssignment: action.payload };

    case "ASSIGN_CASES":
      // In a real implementation, this would trigger an API call
      // For now, we'll just close the dialog and show a success notification
      return {
        ...state,
        showCaseAssignment: false,
        selectedCases: [], // Clear selection after assignment
      };

    case "SET_SELECTED_FIELD_TASK":
      return { ...state, selectedFieldTask: action.payload };

    case "SET_SHOW_FIELD_TASK_DETAILS":
      return { ...state, showFieldTaskDetails: action.payload };

    case "SET_SHOW_CREATE_FIELD_TASK":
      return { ...state, showCreateFieldTask: action.payload };

    case "SET_SHOW_EDIT_FIELD_TASK":
      return { ...state, showEditFieldTask: action.payload };

    case "SET_FIELD_TASK_FORM_DATA":
      return {
        ...state,
        fieldTaskFormData: { ...state.fieldTaskFormData, ...action.payload },
      };

    case "RESET_FIELD_TASK_FORM":
      return {
        ...state,
        fieldTaskFormData: {
          priority: "medium",
          visitType: "collection",
          scheduledDate: formatLocalISODate(),
          scheduledTime: "09:00",
          estimatedDuration: 30,
        },
      };

    case "SET_SELECTED_FIELD_TASKS":
      return { ...state, selectedFieldTasks: action.payload };

    case "SET_SHOW_JOB_SHEET":
      return { ...state, showJobSheet: action.payload };

    case "SET_SHOW_SHARE_OPTIONS":
      return { ...state, showShareOptions: action.payload };

    default:
      return state;
  }
}

// Context interface
interface HardCollectionContextType {
  state: HardCollectionState;
  dispatch: React.Dispatch<HardCollectionAction>;

  // Hard collection hook data
  cases: HardCollectionCase[];
  metrics: any;
  calls: PhoneCallType[];
  callMetrics: any;
  agents: any[];
  queues: any[];
  fieldAgents: any[];
  fieldTasks: any[];
  fieldReports: any[];
  fieldMetrics: any;
  loading: boolean;
  error: string | null;

  // Hard collection actions
  loadData: () => void;
  makeCall: (formData: MakeCallForm) => Promise<PhoneCallType>;
  endCall: (callId: string) => Promise<void>;
  updateCase: (caseId: string, updates: any) => Promise<HardCollectionCase>;
  createFieldTask: (formData: FieldTaskFormData) => Promise<FieldVisitTask>;
  bulkCall: (caseIds: string[]) => Promise<void>;
  bulkExport: (caseIds: string[]) => Promise<void>;
  removeCase: (caseId: string, reason: string) => Promise<void>;

  // Predictive settings
  predictiveSettings: any;
  campaigns: any[];
  activeCampaign: any;
  createCampaign: (data: any) => Promise<string>;
  startCampaign: (campaignId: string) => Promise<void>;
  pauseCampaign: (campaignId: string) => Promise<void>;
  stopCampaign: (campaignId: string) => Promise<void>;
  getCurrentCampaignStats: () => any;
  updateSettings: (settings: any) => Promise<void>;

  // Custom actions
  syncWithMobile: () => Promise<void>;
  monitorCallQuality: () => void;
  addSmartNotification: (notification: any) => void;
  performAdvancedSearch: (searchParams: any) => void;
  importCasesFromAccounts: (accounts: AccountSearchResult[]) => Promise<void>;
}

// Create context
export const HardCollectionContext = createContext<
  HardCollectionContextType | undefined
>(undefined);

// Provider component
export const HardCollectionProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { t } = useLanguage();
  const [state, dispatch] = useReducer(hardCollectionReducer, initialState);
  const { toast } = useToast();

  // Hard Collection Hook
  const hardCollectionHook = useHardCollection();

  // Predictive Settings Context
  const predictiveSettingsHook = usePredictiveSettings();

  // Mobile sync function
  const syncWithMobile = useCallback(async () => {
    
    try {
      dispatch({
        type: "UPDATE_MOBILE_STATUS",
        payload: { pendingSync: state.mobileStatus.pendingSync + 1 },
      });

      // Simulate mobile sync
      await new Promise((resolve) => setTimeout(resolve, 2000));

      dispatch({
        type: "UPDATE_MOBILE_STATUS",
        payload: {
          lastSync: new Date(),
          pendingSync: Math.max(0, state.mobileStatus.pendingSync - 1),
        },
      });

      if (state.professionalFeatures.smartRouting) {
        toast({
          title: t("message.mobile_sync"),
          description: t("message.data_synchronized_successfully"),
          duration: 3000,
        });
      }
    } catch (error) {
      console.error("Mobile sync error:", error);
      toast({
        title: t("message.sync_error"),
        description: t("message.error_synchronizing_with_mobile_device"),
        variant: "destructive",
      });
    }
  }, [
    state.mobileStatus.pendingSync,
    state.professionalFeatures.smartRouting,
    toast,
  ]);

  // Call quality monitoring
  const monitorCallQuality = useCallback(() => {
    if (!state.professionalFeatures.callAnalytics) return;

    // Simulate call quality fluctuations
    dispatch({
      type: "UPDATE_CALL_QUALITY",
      payload: {
        signalStrength: Math.max(
          0,
          Math.min(
            100,
            state.callQuality.signalStrength + (Math.random() - 0.5) * 10,
          ),
        ),
        audioQuality: Math.max(
          0,
          Math.min(
            100,
            state.callQuality.audioQuality + (Math.random() - 0.5) * 5,
          ),
        ),
        latency: Math.max(
          0,
          state.callQuality.latency + (Math.random() - 0.5) * 20,
        ),
        packetLoss: Math.max(
          0,
          Math.min(
            5,
            state.callQuality.packetLoss + (Math.random() - 0.5) * 0.5,
          ),
        ),
        jitter: Math.max(
          0,
          state.callQuality.jitter + (Math.random() - 0.5) * 10,
        ),
        mos: Math.max(
          1,
          Math.min(5, state.callQuality.mos + (Math.random() - 0.5) * 0.2),
        ),
      },
    });
  }, [state.professionalFeatures.callAnalytics, state.callQuality]);

  // Smart notification system
  const addSmartNotification = useCallback(
    (notification: any) => {
      if (!state.professionalFeatures.automaticFollowUp) return;

      dispatch({ type: "ADD_NOTIFICATION", payload: notification });
      dispatch({
        type: "SET_UNREAD_NOTIFICATIONS",
        payload: state.unreadNotifications + 1,
      });

      if (state.notificationSettings.sound) {
        console.log("Playing notification sound");
      }

      if (state.notificationSettings.desktop && "Notification" in window) {
        new Notification(notification.title, {
          body: notification.message,
          icon: "/favicon.ico",
        });
      }
    },
    [
      state.professionalFeatures.automaticFollowUp,
      state.notificationSettings,
      state.unreadNotifications,
    ],
  );

  // Advanced search function
  const performAdvancedSearch = useCallback(
    (searchParams: any) => {
      
      console.log("Advanced search:", searchParams);

      if (state.professionalFeatures.workflowAutomation) {
        toast({
          title: t("button.advanced_search"),
          description: t("message.search_parameters_applied"),
          duration: 2000,
        });
      }
    },
    [state.professionalFeatures.workflowAutomation, toast],
  );

  const importCasesFromAccounts = useCallback(
    async (accounts: AccountSearchResult[]) => {
      
      if (!accounts.length) return;

      const uniqueAccounts = deduplicateAccountsById(accounts);
      const payloads = uniqueAccounts
        .map(buildCasePayloadFromAccount)
        .filter(
          (payload): payload is Partial<HardCollectionCase> => payload !== null,
        );

      if (!payloads.length) {
        toast({
          title: t("message.invalid_selection"),
          description: t("message.could_not_derive_valid_case_data_from_the_selected_accounts"),
          variant: "destructive",
        });
        return;
      }

      try {
        await Promise.all(payloads.map((item) => caseService.createCase(item)));
        toast({
          title: t("message.cases_added"),
          description: `${payloads.length} case(s) added to the hard collection`,
        });
        hardCollectionHook.loadData();
      } catch (error) {
        console.error("Error importing cases:", error);
        toast({
          title: t("message.add_cases_failed"),
          description:
            (error as Error).message ||
            "Unable to import selected accounts into hard collection",
          variant: "destructive",
        });
      }
    },
    [hardCollectionHook, toast],
  );

  // Auto-refresh effect
  useEffect(() => {
    if (!state.autoRefresh) return;

    const interval = setInterval(() => {
      hardCollectionHook.loadData();
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [state.autoRefresh, hardCollectionHook.loadData]);

  // Mobile sync effect
  useEffect(() => {
    if (
      !state.mobileStatus.isConnected ||
      !state.professionalFeatures.workflowAutomation
    )
      return;

    const interval = setInterval(() => {
      syncWithMobile();
    }, MOBILE_SYNC_INTERVAL);

    return () => clearInterval(interval);
  }, [
    state.mobileStatus.isConnected,
    state.professionalFeatures.workflowAutomation,
    syncWithMobile,
  ]);

  // Call quality monitoring effect
  useEffect(() => {
    if (!state.professionalFeatures.callAnalytics) return;

    const interval = setInterval(() => {
      monitorCallQuality();
    }, CALL_QUALITY_CHECK_INTERVAL);

    return () => clearInterval(interval);
  }, [state.professionalFeatures.callAnalytics, monitorCallQuality]);

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const contextValue: HardCollectionContextType = {
    state,
    dispatch,

    // Hard collection hook data
    ...hardCollectionHook,

    // Predictive settings
    predictiveSettings: predictiveSettingsHook.settings,
    ...predictiveSettingsHook,

    // Custom actions
    syncWithMobile,
    monitorCallQuality,
    addSmartNotification,
    performAdvancedSearch,
    importCasesFromAccounts,
  };

  return (
    <HardCollectionContext.Provider value={contextValue}>
      {children}
    </HardCollectionContext.Provider>
  );
};

// Hook to use the context
export const useHardCollectionContext = () => {
  const context = useContext(HardCollectionContext);
  if (context === undefined) {
    throw new Error(
      "useHardCollectionContext must be used within a HardCollectionProvider",
    );
  }
  return context;
};

export const useOptionalHardCollectionContext = () =>
  useContext(HardCollectionContext);
