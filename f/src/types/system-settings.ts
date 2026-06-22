import { Branch } from "@/Interfaces/Branch.interface.ts";

/**
 * Represents the operational status of various system components.
 */
export interface SystemStatus {
  /**
   * Status of the database connection.
   * @example 'Online' | 'Offline'
   */
  database: 'Online' | 'Offline';
  /**
   * Status of the telephony system connection.
   * @example 'Connected' | 'Disconnected'
   */
  telephony: 'Connected' | 'Disconnected';
  /**
   * Status of the CRM synchronization.
   * @example 'Active' | 'Inactive'
   */
  crmSync: 'Active' | 'Inactive';
}

/**
 * Represents a CRM module.
 */
export interface CrmModule {
  id: number;
  name: string;
}

/**
 * Represents a status code used within the system.
 */
export interface StatusCode {
  id?: number;
  /**
   * The unique code for the status.
   * @example 'A3', 'ABORT'
   *
   */
  code: string;
  /**
   * A descriptive explanation of the status code.
   * @example 'No Description', 'ABORTED FILES'
   */
  description: string;
  /**
   * A flag associated with the status code, indicating its applicability.
   * @example 'ALL', 'SOME', 'NONE'
   */
  flag: string; // Consider making this a union type if flags are fixed, e.g., 'ALL' | 'SOME' | 'NONE'
  /**
   * Indicates the type of user allowed for this status code.
   */
  typeOfUserAllow?: string | string[]; // Support both single string and array for backward compatibility
  /**
   * The color associated with the status code for UI representation.
   */
  colorStatus?: string;
  /**
   * Array of module IDs this status is assigned to
   */
  moduleIds?: number[];
  /**
   * Array of modules this status is assigned to
   */
  modules?: CrmModule[];
}

// Enhanced System Settings Data Interface
export interface SystemSettingsData {
  // General Settings
  systemName: string;
  timezone: string; // Corrected from timeZone to match component usage
  dateFormat: string;
  systemStatus: SystemStatus; // Added systemStatus property

  // Client Settings
  clientSettings?: {
    clientName: string;
    clientCode: string;
    clientIndustry: string;
    clientContactPerson: string;
    clientContactEmail: string;
    clientContactPhone: string;
    clientActive: boolean;
    clientAddress?: string;
    clientCity?: string;
    clientState?: string;
    clientZip?: string;
    clientCountry?: string;
    clientDescription?: string;
  };

  // Branch Settings
  branchSettings?: {
    branches?: Branch[];
    autoAssignDefault: boolean;
    requireBranchSelection: boolean;
    showBranchInUserList: boolean;
  };
  // AI Dialer Settings
  aiDialerSettings: {
    // Renamed from aiDialer to match component usage
    dialingMode: string; // Using string based on component usage, could be union type
    maxAttempts: number;
    callTimeout: number; // Added based on component usage
    predictiveRatio: number; // Added based on component usage
    enableAI: boolean; // Added based on component usage
    aiModel: string; // Added based on component usage, could be union type
    voiceSpeed: number; // Added based on component usage
    retryInterval: number; // Added based on component usage
    maxConcurrentCalls: number; // Added based on component usage
    abandonmentThreshold: number; // Added based on component usage
  };

  // IVR Settings
  ivrSettings: { // Enhanced IVR settings with comprehensive options
    enabled?: boolean;
    mainGreeting: string;
    welcomeMessage?: string;
    timeoutMessage?: string;
    invalidInputMessage?: string;
    maxRetries?: number;
    inputTimeout?: number;
    interDigitTimeout?: number;
    enableSpeechRecognition?: boolean;
    defaultAction?: string;
    defaultTarget?: string;
    businessHoursEnabled?: boolean;
    businessHoursStart?: string;
    businessHoursEnd?: string;
    afterHoursMessage?: string;
    afterHoursAction?: string;
    menuOptions: Array<{
      id?: string;
      key: string;
      description: string;
      action?: 'transfer' | 'voicemail' | 'queue' | 'hangup' | 'submenu';
      target?: string;
      enabled?: boolean;
    }> | string[]; // Support both new format and legacy string array
    voiceLoggerFiles?: Array<{
      id: string;
      name: string;
      fileName: string;
      fileSize: number;
      uploadDate: string;
      duration?: number;
      fileType: string;
      url?: string;
    }>;
    // Outgoing Call IVR Settings
    outgoingCallSettings?: {
      enabled: boolean;
      preCallAnnouncement?: string;
      preCallAnnouncementEnabled?: boolean;
      voicemailDetection?: boolean;
      voicemailMessage?: string;
      voicemailMessageDrop?: boolean;
      callRecordingEnabled?: boolean;
      callRecordingAnnouncement?: string;
      automaticCallbackEnabled?: boolean;
      callbackRetryAttempts?: number;
      callbackRetryInterval?: number; // in minutes
      callbackSchedulingEnabled?: boolean;
      maxCallDuration?: number; // in seconds
      callProgressAnalysis?: boolean;
      answeringMachineDetection?: boolean;
      amdSensitivity?: 'low' | 'medium' | 'high';
      callDisposition?: boolean;
      dispositionCodes?: string[];
      // Voice logger files for outgoing calls
      voiceLoggerFiles?: Array<{
        id: string;
        name: string;
        fileName: string;
        fileSize: number;
        uploadDate: string;
        duration?: number;
        fileType: string;
        url?: string;
        purpose?: 'pre-call-announcement' | 'voicemail-message' | 'recording-announcement' | 'general';
      }>;
    };
  };

  // SMS Settings
  smsSettings: { // Added smsSettings property
    defaultSenderId: string;
    autoReplyEnabled: boolean;
    autoReplyMessage: string; // Added based on component usage
    maxMessageLength: number; // Added based on component usage
    deliveryReports: boolean; // Added based on component usage
    scheduleEnabled: boolean; // Added based on component usage
  };

  // API Settings
  apiSettings: {
    apiKey: string;
    apiEndpoint: string;
    webhookUrl: string;
    oauthClientId: string;
    oauthClientSecret: string;
    // New API versioning and configuration fields
    apiVersion: string;
    environment: 'development' | 'staging' | 'production';
    authMethod: 'api-key' | 'oauth' | 'bearer-token';
    bearerToken: string;
    requestTimeout: number;
    maxRetries: number;
    rateLimitPerMinute: number;
    enableLogging: boolean;
    enableCaching: boolean;
    cacheExpiryMinutes: number;
  };

  // Status Settings
  statusCodes: StatusCode[]; // Added statusCodes property

  // Keeping other settings for completeness, assuming they might be used elsewhere
  // Voice Broadcast Settings
  voiceBroadcast?: {
    enabled: boolean;
    maxConcurrentCalls: number;
    voiceMessage: string;
    callTimeout: number;
    retryAttempts: number;
    retryDelay: number;
    timeZoneHandling: boolean;
    callWindowStart: string;
    callWindowEnd: string;
    daysOfWeek: string[];
    callRecording: boolean;
    deliveryReports: boolean;
  };

  // Predictive Dialer Settings
  predictiveDialer?: {
    enabled: boolean;
    algorithmType: 'simple' | 'advanced' | 'ml-based';
    callRatio: number;
    maxWaitTime: number;
    abandonedCallThreshold: number;
    agentAvailabilityThreshold: number;
    callPacing: 'manual' | 'automatic';
    predictiveAccuracy: number;
    callDistribution: 'round-robin' | 'skill-based' | 'priority';
    callRecording: boolean;
    realTimeMonitoring: boolean;
  };
}
