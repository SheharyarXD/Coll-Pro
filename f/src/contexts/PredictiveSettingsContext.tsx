import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useLanguage } from "./LanguageContext";

export interface Agent {
  id: string;
  name: string;
  email: string;
  department: string;
  status: "active" | "inactive" | "busy" | "offline";
  assignedCases: number;
  maxCases: number;
  skills: string[];
  performance: number;
  availability: "available" | "on_call" | "break" | "offline";
}

export interface PredictiveAnalytics {
  expectedSuccessRate: number;
  estimatedDuration: number; // in hours
  recommendedDialRatio: number;
  optimalCallTime: string;
  predictedContactRate: number;
  riskScore: "low" | "medium" | "high";
  confidenceLevel: number; // percentage
}

export interface PredictiveSettings {
  availablePhoneNumbers: number;
  availableEmailAddresses: number;
  availableSmsNumbers: number;
  fetchedRecords: number;
  fetchNumber: number;
  campaignName: string;
  campaignType: "predictive_dialer" | "progressive_dialer" | "preview_dialer";
  campaignPriority: "low" | "medium" | "high";
  dialRatio: number;
  maxConcurrentCalls: number;
  assignedAgent: string;
  assignedAgents: string[]; // Multiple agent assignment
  scheduleTime: string;
  availableNumbersOnly: boolean;
  predictiveMode: boolean;
  autoCreateCampaign: boolean;
  scheduleCampaign: boolean;
  answerDetection: string;
  callTimeout: number;
  retryAttempts: number;
  retryInterval: number;
  voicemailDetection: boolean;
  amdSensitivity: number;
  callRecording: boolean;
  complianceMode: boolean;
  dncListEnabled: boolean;
  timeZoneRespect: boolean;
  callWindowStart: string;
  callWindowEnd: string;
  agentAssignmentMode: "single" | "multiple" | "round_robin" | "load_balanced";
  autoAssignAgents: boolean;
  // New predictive settings
  enablePredictiveAnalytics: boolean;
  autoOptimizeDialRatio: boolean;
  intelligentScheduling: boolean;
  adaptiveRetryLogic: boolean;
  predictiveAgentAssignment: boolean;
}

export interface PredictiveCampaign {
  id: string;
  name: string;
  description: string;
  status: "draft" | "active" | "paused" | "completed" | "stopped";
  createdDate: string;
  startDate?: string;
  endDate?: string;
  targetCases: string[];
  completedCalls: number;
  successfulContacts: number;
  totalAttempts: number;
  settings: PredictiveSettings;
  analytics?: PredictiveAnalytics;
}

interface PredictiveSettingsContextType {
  settings: PredictiveSettings;
  campaigns: PredictiveCampaign[];
  activeCampaign: PredictiveCampaign | null;
  agents: Agent[];
  loading: boolean;
  error: string | null;

  // Settings operations
  updateSettings: (newSettings: Partial<PredictiveSettings>) => Promise<void>;
  resetSettings: () => void;
  saveSettings: () => Promise<void>;

  // Campaign operations
  createCampaign: (
    campaignData: Partial<PredictiveCampaign>,
  ) => Promise<string>;
  updateCampaign: (
    campaignId: string,
    updates: Partial<PredictiveCampaign>,
  ) => Promise<void>;
  deleteCampaign: (campaignId: string) => Promise<void>;
  startCampaign: (campaignId: string) => Promise<void>;
  pauseCampaign: (campaignId: string) => Promise<void>;
  stopCampaign: (campaignId: string) => Promise<void>;

  // Agent operations
  fetchAgents: () => Promise<void>;
  assignAgent: (agentId: string) => Promise<void>;
  assignMultipleAgents: (agentIds: string[]) => Promise<void>;
  removeAgentAssignment: (agentId: string) => Promise<void>;
  getAvailableAgents: () => Agent[];
  getAssignedAgents: () => Agent[];

  // Data operations
  fetchNumbers: () => Promise<void>;
  fetchRecords: (count: number) => Promise<void>;

  // Real-time operations
  getCurrentCampaignStats: () => {
    activeCalls: number;
    queuedCalls: number;
    completedCalls: number;
    successRate: number;
  };

  // Predictive Analytics operations
  generatePredictiveAnalytics: (
    campaignData: Partial<PredictiveCampaign>,
  ) => Promise<PredictiveAnalytics>;
  optimizeSettings: (
    targetCases: string[],
    currentSettings: PredictiveSettings,
  ) => Promise<Partial<PredictiveSettings>>;
}

// Mock agents data
const mockAgents: Agent[] = [
  {
    id: "agent1",
    name: "John Smith",
    email: "john.smith@company.com",
    department: "Collections",
    status: "active",
    assignedCases: 15,
    maxCases: 25,
    skills: ["phone", "email", "negotiation"],
    performance: 92,
    availability: "available",
  },
  {
    id: "agent2",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    department: "Collections",
    status: "active",
    assignedCases: 20,
    maxCases: 30,
    skills: ["phone", "sms", "legal"],
    performance: 88,
    availability: "available",
  },
  {
    id: "agent3",
    name: "Mike Davis",
    email: "mike.davis@company.com",
    department: "Recovery",
    status: "active",
    assignedCases: 12,
    maxCases: 20,
    skills: ["phone", "field_visit", "negotiation"],
    performance: 95,
    availability: "on_call",
  },
  {
    id: "agent4",
    name: "Lisa Wilson",
    email: "lisa.wilson@company.com",
    department: "Collections",
    status: "active",
    assignedCases: 18,
    maxCases: 25,
    skills: ["email", "sms", "documentation"],
    performance: 87,
    availability: "available",
  },
  {
    id: "agent5",
    name: "David Brown",
    email: "david.brown@company.com",
    department: "Recovery",
    status: "active",
    assignedCases: 8,
    maxCases: 15,
    skills: ["phone", "legal", "escalation"],
    performance: 91,
    availability: "break",
  },
];

const defaultSettings: PredictiveSettings = {
  availablePhoneNumbers: 0,
  availableEmailAddresses: 0,
  availableSmsNumbers: 0,
  fetchedRecords: 0,
  fetchNumber: 100,
  campaignName: "",
  campaignType: "predictive_dialer",
  campaignPriority: "medium",
  dialRatio: 1.5,
  maxConcurrentCalls: 10,
  assignedAgent: "",
  assignedAgents: [],
  scheduleTime: "",
  availableNumbersOnly: true,
  predictiveMode: true,
  autoCreateCampaign: false,
  scheduleCampaign: false,
  answerDetection: "AI-Powered",
  callTimeout: 30,
  retryAttempts: 3,
  retryInterval: 2,
  voicemailDetection: true,
  amdSensitivity: 5,
  callRecording: true,
  complianceMode: true,
  dncListEnabled: true,
  timeZoneRespect: true,
  callWindowStart: "09:00",
  callWindowEnd: "17:00",
  agentAssignmentMode: "single",
  autoAssignAgents: false,
  // New predictive settings defaults
  enablePredictiveAnalytics: true,
  autoOptimizeDialRatio: false,
  intelligentScheduling: false,
  adaptiveRetryLogic: false,
  predictiveAgentAssignment: false,
};

const PredictiveSettingsContext = createContext<
  PredictiveSettingsContextType | undefined
>(undefined);

export const usePredictiveSettings = () => {
  const context = useContext(PredictiveSettingsContext);
  if (context === undefined) {
    throw new Error(
      "usePredictiveSettings must be used within a PredictiveSettingsProvider",
    );
  }
  return context;
};

interface PredictiveSettingsProviderProps {
  children: ReactNode;
}

export const PredictiveSettingsProvider: React.FC<
  PredictiveSettingsProviderProps
> = ({ children }) => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<PredictiveSettings>(defaultSettings);
  const [campaigns, setCampaigns] = useState<PredictiveCampaign[]>([]);
  const [activeCampaign, setActiveCampaign] =
    useState<PredictiveCampaign | null>(null);
  const [agents, setAgents] = useState<Agent[]>(mockAgents);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    
    try {
      setLoading(true);
      setError(null);

      // Simulate API calls to load settings and campaigns
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Load saved settings from localStorage or API
      const savedSettings = localStorage.getItem("predictiveSettings");
      if (savedSettings) {
        setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
      }

      // Load campaigns
      const savedCampaigns = localStorage.getItem("predictiveCampaigns");
      if (savedCampaigns) {
        const parsedCampaigns = JSON.parse(savedCampaigns);
        setCampaigns(parsedCampaigns);

        // Find active campaign
        const active = parsedCampaigns.find(
          (c: PredictiveCampaign) => c.status === "active",
        );
        setActiveCampaign(active || null);
      }

      // Simulate fetching available numbers
      await fetchNumbers();
    } catch (err) {
      setError(t("message.failed_to_load_predictive_settings_data"));
      console.error("Error loading predictive settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<PredictiveSettings>) => {
    
    try {
      setError(null);
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);

      // Save to localStorage (in real app, this would be an API call)
      localStorage.setItem(
        "predictiveSettings",
        JSON.stringify(updatedSettings),
      );
    } catch (err) {
      setError(t("message.failed_to_update_settings"));
      throw err;
    }
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem("predictiveSettings");
  };

  const saveSettings = async () => {
    
    try {
      setError(null);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      localStorage.setItem("predictiveSettings", JSON.stringify(settings));
    } catch (err) {
      setError(t("message.failed_to_save_settings"));
      throw err;
    }
  };

  const createCampaign = async (
    campaignData: Partial<PredictiveCampaign>,
  ): Promise<string> => {
    
    try {
      setError(null);
      const newCampaign: PredictiveCampaign = {
        id: `campaign_${Date.now()}`,
        name: campaignData.name || `Campaign ${campaigns.length + 1}`,
        description: campaignData.description || "",
        status: "draft",
        createdDate: new Date().toISOString(),
        targetCases: campaignData.targetCases || [],
        completedCalls: 0,
        successfulContacts: 0,
        totalAttempts: 0,
        settings: { ...settings, ...campaignData.settings },
        ...campaignData,
      };

      const updatedCampaigns = [...campaigns, newCampaign];
      setCampaigns(updatedCampaigns);
      localStorage.setItem(
        "predictiveCampaigns",
        JSON.stringify(updatedCampaigns),
      );

      return newCampaign.id;
    } catch (err) {
      setError(t("message.failed"));
      throw err;
    }
  };

  const updateCampaign = async (
    campaignId: string,
    updates: Partial<PredictiveCampaign>,
  ) => {
    
    try {
      setError(null);
      const updatedCampaigns = campaigns.map((campaign) =>
        campaign.id === campaignId ? { ...campaign, ...updates } : campaign,
      );
      setCampaigns(updatedCampaigns);
      localStorage.setItem(
        "predictiveCampaigns",
        JSON.stringify(updatedCampaigns),
      );

      // Update active campaign if it's the one being updated
      if (activeCampaign?.id === campaignId) {
        setActiveCampaign({ ...activeCampaign, ...updates });
      }
    } catch (err) {
      setError(t("message.campaigns_toast_update_failed"));
      throw err;
    }
  };

  const deleteCampaign = async (campaignId: string) => {
    
    try {
      setError(null);
      const updatedCampaigns = campaigns.filter(
        (campaign) => campaign.id !== campaignId,
      );
      setCampaigns(updatedCampaigns);
      localStorage.setItem(
        "predictiveCampaigns",
        JSON.stringify(updatedCampaigns),
      );

      // Clear active campaign if it's the one being deleted
      if (activeCampaign?.id === campaignId) {
        setActiveCampaign(null);
      }
    } catch (err) {
      setError(t("message.campaigns_toast_delete_failed"));
      throw err;
    }
  };

  const startCampaign = async (campaignId: string) => {
    
    try {
      setError(null);

      // Stop any currently active campaign
      if (activeCampaign) {
        await pauseCampaign(activeCampaign.id);
      }

      const campaign = campaigns.find((c) => c.id === campaignId);
      if (!campaign) {
        throw new Error("Campaign not found");
      }

      const updatedCampaign = {
        ...campaign,
        status: "active" as const,
        startDate: new Date().toISOString(),
      };

      await updateCampaign(campaignId, updatedCampaign);
      setActiveCampaign(updatedCampaign);
    } catch (err) {
      setError(t("message.campaigns_toast_start_failed"));
      throw err;
    }
  };

  const pauseCampaign = async (campaignId: string) => {
    
    try {
      setError(null);
      await updateCampaign(campaignId, { status: "paused" });

      if (activeCampaign?.id === campaignId) {
        setActiveCampaign(null);
      }
    } catch (err) {
      setError(t("message.campaigns_toast_pause_failed"));
      throw err;
    }
  };

  const stopCampaign = async (campaignId: string) => {
    
    try {
      setError(null);
      await updateCampaign(campaignId, {
        status: "stopped",
        endDate: new Date().toISOString(),
      });

      if (activeCampaign?.id === campaignId) {
        setActiveCampaign(null);
      }
    } catch (err) {
      setError(t("message.campaigns_toast_stop_failed"));
      throw err;
    }
  };

  const fetchNumbers = async () => {
    
    try {
      setError(null);
      // Simulate API call to fetch available numbers
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate random numbers for demo
      const phoneNumbers = Math.floor(Math.random() * 50) + 10;
      const emailAddresses = Math.floor(Math.random() * 30) + 5;
      const smsNumbers = Math.floor(Math.random() * 40) + 8;

      await updateSettings({
        availablePhoneNumbers: phoneNumbers,
        availableEmailAddresses: emailAddresses,
        availableSmsNumbers: smsNumbers,
      });
    } catch (err) {
      setError(t("message.failed_to_fetch_numbers"));
      throw err;
    }
  };

  const fetchRecords = async (count: number) => {
    
    try {
      setError(null);
      // Simulate API call to fetch records
      await new Promise((resolve) => setTimeout(resolve, 800));

      await updateSettings({
        fetchedRecords: count,
        fetchNumber: count,
      });
    } catch (err) {
      setError(t("message.failed_to_fetch_records"));
      throw err;
    }
  };

  const getCurrentCampaignStats = () => {
    if (!activeCampaign) {
      return {
        activeCalls: 0,
        queuedCalls: 0,
        completedCalls: 0,
        successRate: 0,
      };
    }

    // Simulate real-time stats
    return {
      activeCalls: Math.floor(Math.random() * settings.maxConcurrentCalls),
      queuedCalls: Math.floor(Math.random() * 100),
      completedCalls: activeCampaign.completedCalls,
      successRate:
        activeCampaign.totalAttempts > 0
          ? (activeCampaign.successfulContacts / activeCampaign.totalAttempts) *
            100
          : 0,
    };
  };

  // Agent management functions
  const fetchAgents = async () => {
    
    try {
      setError(null);
      // Simulate API call to fetch agents
      await new Promise((resolve) => setTimeout(resolve, 500));

      // In a real app, this would fetch from an API
      setAgents(mockAgents);
    } catch (err) {
      setError(t("message.failed_to_fetch_agents"));
      throw err;
    }
  };

  const assignAgent = async (agentId: string) => {
    
    try {
      setError(null);

      if (settings.agentAssignmentMode === "single") {
        // Replace existing assignment
        await updateSettings({
          assignedAgent: agentId,
          assignedAgents: [agentId],
        });
      } else {
        // Add to existing assignments
        const newAssignedAgents = [...settings.assignedAgents];
        if (!newAssignedAgents.includes(agentId)) {
          newAssignedAgents.push(agentId);
          await updateSettings({ assignedAgents: newAssignedAgents });
        }
      }
    } catch (err) {
      setError(t("message.failed_to_assign_agent"));
      throw err;
    }
  };

  const assignMultipleAgents = async (agentIds: string[]) => {
    
    try {
      setError(null);

      if (settings.agentAssignmentMode === "single" && agentIds.length > 0) {
        // Take only the first agent for single mode
        await updateSettings({
          assignedAgent: agentIds[0],
          assignedAgents: [agentIds[0]],
        });
      } else {
        // Add all agents for multiple mode
        const uniqueAgentIds = [
          ...new Set([...settings.assignedAgents, ...agentIds]),
        ];
        await updateSettings({ assignedAgents: uniqueAgentIds });
      }
    } catch (err) {
      setError(t("message.failed_to_assign_multiple_agents"));
      throw err;
    }
  };

  const removeAgentAssignment = async (agentId: string) => {
    
    try {
      setError(null);

      const newAssignedAgents = settings.assignedAgents.filter(
        (id) => id !== agentId,
      );
      const newAssignedAgent =
        settings.assignedAgent === agentId ? "" : settings.assignedAgent;

      await updateSettings({
        assignedAgent: newAssignedAgent,
        assignedAgents: newAssignedAgents,
      });
    } catch (err) {
      setError(t("message.failed_to_remove_agent_assignment"));
      throw err;
    }
  };

  const getAvailableAgents = () => {
    return agents.filter(
      (agent) =>
        agent.status === "active" &&
        agent.availability === "available" &&
        agent.assignedCases < agent.maxCases,
    );
  };

  const getAssignedAgents = () => {
    return agents.filter((agent) => settings.assignedAgents.includes(agent.id));
  };

  // Predictive Analytics Functions
  const generatePredictiveAnalytics = async (
    campaignData: Partial<PredictiveCampaign>,
  ): Promise<PredictiveAnalytics> => {
    
    try {
      setError(null);
      // Simulate AI-powered analytics generation
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const targetCasesCount = campaignData.targetCases?.length || 0;
      const assignedAgentsCount =
        campaignData.settings?.assignedAgents?.length || 1;
      const dialRatio = campaignData.settings?.dialRatio || 1.5;
      const maxConcurrentCalls =
        campaignData.settings?.maxConcurrentCalls || 10;

      // Simulate predictive calculations based on historical data and current settings
      const baseSuccessRate = Math.random() * 30 + 15; // 15-45%
      const expectedSuccessRate = Math.min(
        baseSuccessRate * (assignedAgentsCount * 0.1 + 0.9),
        60,
      );

      const callsPerHour = maxConcurrentCalls * dialRatio * 0.7; // Accounting for connection time
      const estimatedDuration =
        targetCasesCount > 0 ? targetCasesCount / callsPerHour : 1;

      const recommendedDialRatio =
        targetCasesCount > 100
          ? Math.min(2.0, 1.2 + assignedAgentsCount * 0.1)
          : Math.max(1.2, dialRatio * 0.9);

      const currentHour = new Date().getHours();
      const optimalCallTime =
        currentHour < 10
          ? "10:00"
          : currentHour > 16
            ? "14:00"
            : `${currentHour + 1}:00`;

      const predictedContactRate = expectedSuccessRate * 0.8; // Contact rate is typically lower than success rate

      const riskScore: "low" | "medium" | "high" =
        expectedSuccessRate > 40
          ? "low"
          : expectedSuccessRate > 25
            ? "medium"
            : "high";

      const confidenceLevel = Math.min(
        95,
        60 + assignedAgentsCount * 5 + (targetCasesCount > 50 ? 10 : 0),
      );

      return {
        expectedSuccessRate: Math.round(expectedSuccessRate * 10) / 10,
        estimatedDuration: Math.round(estimatedDuration * 10) / 10,
        recommendedDialRatio: Math.round(recommendedDialRatio * 10) / 10,
        optimalCallTime,
        predictedContactRate: Math.round(predictedContactRate * 10) / 10,
        riskScore,
        confidenceLevel: Math.round(confidenceLevel),
      };
    } catch (err) {
      setError(t("message.failed_to_generate_predictive_analytics"));
      throw err;
    }
  };

  const optimizeSettings = async (
    targetCases: string[],
    currentSettings: PredictiveSettings,
  ): Promise<Partial<PredictiveSettings>> => {
    
    try {
      setError(null);
      // Simulate AI optimization
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const caseCount = targetCases.length;
      const availableAgents = getAvailableAgents().length;

      const optimizedSettings: Partial<PredictiveSettings> = {};

      // Optimize dial ratio based on case count and available agents
      if (currentSettings.autoOptimizeDialRatio) {
        if (caseCount > 500) {
          optimizedSettings.dialRatio = Math.min(
            2.0,
            1.5 + availableAgents * 0.1,
          );
        } else if (caseCount > 100) {
          optimizedSettings.dialRatio = 1.3;
        } else {
          optimizedSettings.dialRatio = 1.2;
        }
      }

      // Optimize concurrent calls
      if (availableAgents > 0) {
        optimizedSettings.maxConcurrentCalls = Math.min(
          50,
          Math.max(5, availableAgents * 3),
        );
      }

      // Intelligent scheduling
      if (currentSettings.intelligentScheduling) {
        const currentHour = new Date().getHours();
        if (currentHour < 9 || currentHour > 17) {
          optimizedSettings.callWindowStart = "09:00";
          optimizedSettings.callWindowEnd = "17:00";
        }
      }

      // Adaptive retry logic
      if (currentSettings.adaptiveRetryLogic) {
        if (caseCount > 1000) {
          optimizedSettings.retryAttempts = 2; // Fewer retries for large campaigns
          optimizedSettings.retryInterval = 4; // Longer intervals
        } else {
          optimizedSettings.retryAttempts = 3;
          optimizedSettings.retryInterval = 2;
        }
      }

      // Predictive agent assignment
      if (currentSettings.predictiveAgentAssignment && availableAgents > 1) {
        const topPerformers = agents
          .filter(
            (agent) => agent.status === "active" && agent.performance > 85,
          )
          .slice(0, Math.min(3, availableAgents))
          .map((agent) => agent.id);

        if (topPerformers.length > 0) {
          optimizedSettings.assignedAgents = topPerformers;
          optimizedSettings.agentAssignmentMode = "multiple";
        }
      }

      return optimizedSettings;
    } catch (err) {
      setError(t("message.failed_to_optimize_settings"));
      throw err;
    }
  };

  let value: PredictiveSettingsContextType = {
    settings,
    campaigns,
    activeCampaign,
    agents,
    loading,
    error,
    updateSettings,
    resetSettings,
    saveSettings,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    startCampaign,
    pauseCampaign,
    stopCampaign,
    fetchAgents,
    assignAgent,
    assignMultipleAgents,
    removeAgentAssignment,
    getAvailableAgents,
    getAssignedAgents,
    fetchNumbers,
    fetchRecords,
    getCurrentCampaignStats,
    generatePredictiveAnalytics,
    optimizeSettings,
  };

  return (
    <PredictiveSettingsContext.Provider value={value}>
      {children}
    </PredictiveSettingsContext.Provider>
  );
};
