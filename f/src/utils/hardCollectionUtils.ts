import {
    CallFilters,
    CaseFilters,
    HardCollectionCase,
    PhoneCall,
} from "@/types/hardCollection";

// Currency formatting utility
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Duration formatting utility
export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Time formatting utility
export const formatTime = (timeString: string): string => {
  if (!timeString) return "—";
  // Handle time in HH:mm:ss or HH:mm format
  const timeParts = timeString.split(":");
  if (timeParts.length >= 2) {
    return `${timeParts[0].padStart(2, "0")}:${timeParts[1].padStart(2, "0")}`;
  }
  // Fallback to parsing as full datetime
  try {
    return new Date(timeString).toLocaleTimeString("uz-UZ", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return timeString;
  }
};

// Date formatting utility
export const formatDate = (dateString: string): string => {
  if (!dateString) return "—";
  
  try {
    // Handle SQL date format (YYYY-MM-DD) or ISO datetime
    // First try standard parsing
    let date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      // Try parsing SQL date format YYYY-MM-DD
      const parts = dateString.split('T')[0].split('-'); // Handle both date and datetime
      if (parts.length === 3) {
        const [year, month, day] = parts.map(p => parseInt(p, 10));
        date = new Date(year, month - 1, day); // month is 0-indexed in JS
      }
    }
    
    // Check again if date is valid after parsing attempts
    if (isNaN(date.getTime())) {
      console.warn("Invalid date format:", dateString);
      return dateString; // Return original string if all parsing fails
    }
    
    return date.toLocaleDateString("uz-UZ");
  } catch (error) {
    console.error("Error parsing date:", dateString, error);
    return dateString;
  }
};

// Call status color utility
export const getCallStatusColor = (status: string): string => {
  switch (status) {
    case "active":
      return "bg-green-500";
    case "completed":
      return "bg-blue-500";
    case "missed":
      return "bg-red-500";
    case "failed":
      return "bg-red-600";
    case "queued":
      return "bg-yellow-500";
    case "ringing":
      return "bg-orange-500";
    default:
      return "bg-gray-500";
  }
};

// Priority color utility
export const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case "urgent":
    case "critical":
      return "bg-red-600 text-white";
    case "high":
      return "bg-red-500 text-white";
    case "medium":
      return "bg-yellow-500 text-white";
    case "low":
      return "bg-green-500 text-white";
    default:
      return "bg-gray-500 text-white";
  }
};

// Case filtering utility
export const filterCases = (
  cases: HardCollectionCase[],
  filters: CaseFilters,
): HardCollectionCase[] => {
  return cases.filter((caseItem) => {
    const matchesSearch =
      filters.searchTerm === "" ||
      caseItem.debtorName
        .toLowerCase()
        .includes(filters.searchTerm.toLowerCase()) ||
      caseItem.accountNumber
        .toLowerCase()
        .includes(filters.searchTerm.toLowerCase()) ||
      caseItem.debtorId
        .toLowerCase()
        .includes(filters.searchTerm.toLowerCase());

    const matchesStatus = (() => {
      if (filters.statusFilter === "all") return true;
      // Compare against status code or id string
      const byCode = caseItem.status?.code === filters.statusFilter;
      const byId = String(caseItem.status?.id) === String(filters.statusFilter);
      return byCode || byId;
    })();
    const matchesPriority =
      filters.priorityFilter === "all" ||
      caseItem.priority === filters.priorityFilter;
    const matchesStage =
      filters.stageFilter === "all" ||
      caseItem.collectionStage === filters.stageFilter;
    const matchesCollector =
      filters.collectorFilter === "all" ||
      caseItem.assignedCollector === filters.collectorFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesStage &&
      matchesCollector
    );
  });
};

// Call filtering utility
export const filterCalls = (
  calls: PhoneCall[],
  filters: CallFilters,
): PhoneCall[] => {
  return calls.filter((call) => {
    const matchesStatus =
      filters.callStatusFilter === "all" ||
      call.status === filters.callStatusFilter;
    const matchesAgent =
      filters.agentFilter === "all" || call.agent === filters.agentFilter;
    const matchesCallType =
      filters.callTypeFilter === "all" ||
      call.callType === filters.callTypeFilter;

    return matchesStatus && matchesAgent && matchesCallType;
  });
};

// Status translation utility
export const translateStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    active: "Faol",
    on_hold: "Kutishda",
    settled: "Hal qilingan",
    written_off: "Hisobdan chiqarilgan",
    legal_pending: "Huquqiy kutilmoqda",
    pending: "Kutilmoqda",
    assigned: "Tayinlangan",
    in_progress: "Jarayonda",
    completed: "Bajarilgan",
    failed: "Muvaffaqiyatsiz",
    cancelled: "Bekor qilingan",
    ringing: "Qo'ng'iroq qilinmoqda",
    missed: "Javobsiz",
    queued: "Navbatda",
  };
  return statusMap[status] || status;
};

// Priority translation utility
export const translatePriority = (priority: string): string => {
  const priorityMap: Record<string, string> = {
    low: "Past",
    medium: "O'rta",
    high: "Yuqori",
    critical: "Kritik",
    urgent: "Shoshilinch",
  };
  return priorityMap[priority] || priority;
};

// Collection stage translation utility
export const translateCollectionStage = (stage: string): string => {
  const stageMap: Record<string, string> = {
    pre_legal: "Huquqiy oldi",
    legal_notice: "Huquqiy ogohlantirish",
    legal_action: "Huquqiy chora",
    judgment: "Hukm",
    enforcement: "Ijro",
  };
  return stageMap[stage] || stage;
};

// Visit type translation utility
export const translateVisitType = (visitType: string): string => {
  const visitTypeMap: Record<string, string> = {
    collection: "Undirish",
    verification: "Tekshirish",
    legal_notice: "Huquqiy xat",
    asset_check: "Mol-mulk tekshiruvi",
  };
  return visitTypeMap[visitType] || visitType;
};

// Generate unique ID utility
export const generateId = (prefix: string = ""): string => {
  return `${prefix}${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Validate phone number utility
export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
};

// Calculate days past due
export const calculateDaysPastDue = (lastPaymentDate: string): number => {
  const lastPayment = new Date(lastPaymentDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastPayment.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Calculate recovery rate
export const calculateRecoveryRate = (
  recoveredAmount: number,
  totalAmount: number,
): number => {
  if (totalAmount === 0) return 0;
  return Math.round((recoveredAmount / totalAmount) * 100);
};

// Sort cases by priority
export const sortCasesByPriority = (
  cases: HardCollectionCase[],
): HardCollectionCase[] => {
  const priorityOrder: Record<string, number> = {
    urgent: 4,
    high: 3,
    medium: 2,
    low: 1,
  };
  return [...cases].sort((a, b) => {
    return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
  });
};

// Get next business day
export const getNextBusinessDay = (date: Date = new Date()): Date => {
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  // Skip weekends
  while (nextDay.getDay() === 0 || nextDay.getDay() === 6) {
    nextDay.setDate(nextDay.getDate() + 1);
  }

  return nextDay;
};

// Export data to CSV
export const exportToCSV = (data: any[], filename: string): void => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((header) => `"${row[header] || ""}"`).join(","),
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
