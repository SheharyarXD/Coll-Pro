// Mock data for call recordings - extracted to reduce component size
export interface CallRecording {
  id: string;
  callerId: string;
  callerName: string;
  receiverNumber: string;
  receiverName?: string;
  agent: string;
  duration: number;
  recordingDuration: string;
  date: string;
  startTime: string;
  endTime: string;
  callType: "inbound" | "outbound" | "internal";
  status: "completed" | "missed" | "abandoned" | "transferred";
  recordingStatus: "available" | "processing" | "failed" | "archived";
  quality: "excellent" | "good" | "fair" | "poor";
  fileSize: string;
  filePath: string;
  transcriptionStatus: "completed" | "processing" | "failed" | "not-started";
  transcriptionText?: string;
  department: string;
  location: string;
  country: string;
  region: string;
  city: string;
  timezone: string;
  language: string;
  priority: "high" | "medium" | "low";
  tags: string[];
  notes?: string;
  customerSatisfaction?: number;
  callReason?: string;
  resolution?: string;
  followUpRequired?: boolean;
  isStarred?: boolean;
  isArchived?: boolean;
  isConfidential?: boolean;
  isVip?: boolean;
  complianceStatus: "compliant" | "review-required" | "non-compliant";
  retentionDate: string;
  createdBy: string;
  lastAccessedBy?: string;
  lastAccessedAt?: string;
  downloadCount: number;
  shareCount: number;
  playCount: number;
  bookmarks?: { time: string; note: string }[];
  metadata?: {
    codec: string;
    bitrate: string;
    sampleRate: string;
    channels: number;
  };
}

export const uzbekistanRegions = [
  "Tashkent",
  "Samarkand",
  "Bukhara",
  "Andijan",
  "Fergana",
  "Namangan",
  "Kashkadarya",
  "Surkhandarya",
  "Jizzakh",
  "Syrdarya",
  "Navoi",
  "Khorezm",
  "Karakalpakstan",
];

export const uzbekistanLanguages = [
  "Uzbek",
  "Russian",
  "Tajik",
  "Kazakh",
  "Karakalpak",
  "Kyrgyz",
];
