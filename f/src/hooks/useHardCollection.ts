import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import apiClient from "@/lib/api";
import {
    Agent,
    CallMetrics,
    CallQueue,
    CollectionMetrics,
    FieldAgent,
    FieldVisitMetrics,
    FieldVisitReport,
    FieldVisitTask,
    HardCollectionCase,
    MakeCallForm,
    PhoneCall,
} from "@/types/hardCollection";
import { generateId } from "@/utils/hardCollectionUtils";
import { useCallback, useEffect, useState } from "react";

/**
 * Helper function to calculate collection metrics from cases
 */
const calculateCollectionMetrics = (cases: HardCollectionCase[]): CollectionMetrics => {
  const totalCases = cases.length;
  const totalAmount = cases.reduce((sum, c) => sum + c.originalAmount, 0);
  const currentBalance = cases.reduce((sum, c) => sum + c.currentBalance, 0);
  const recoveredAmount = totalAmount - currentBalance;
  const recoveryRate = totalAmount > 0 ? (recoveredAmount / totalAmount) * 100 : 0;
  
  // Calculate average days to resolve (for settled cases)
  const settledCases = cases.filter(c => c.status.code === 'settled' || c.status.code === 'written_off');
  const averageDaysToResolve = settledCases.length > 0
    ? settledCases.reduce((sum, c) => sum + c.daysPastDue, 0) / settledCases.length
    : 0;
  
  const activeCases = cases.filter(c => c.status.code === 'active').length;
  const legalCases = cases.filter(c => 
    c.collectionStage === 'legal_action' || 
    c.collectionStage === 'judgment' || 
    c.collectionStage === 'enforcement'
  ).length;

  return {
    totalCases,
    totalAmount,
    recoveredAmount,
    recoveryRate,
    averageDaysToResolve,
    activeCases,
    settledCases: settledCases.length,
    legalCases,
  };
};

/**
 * Helper function to calculate call metrics from call records
 */
const calculateCallMetrics = (calls: PhoneCall[]): CallMetrics => {
  const totalCalls = calls.length;
  const activeCalls = calls.filter(c => c.status === 'ringing' || c.status === 'active').length;
  const completedCalls = calls.filter(c => c.status === 'completed').length;
  const missedCalls = calls.filter(c => c.status === 'missed' || c.callResult === 'no_answer').length;
  
  const callsWithDuration = calls.filter(c => c.duration && c.duration > 0);
  const avgCallDuration = callsWithDuration.length > 0
    ? callsWithDuration.reduce((sum, c) => sum + (c.duration || 0), 0) / callsWithDuration.length
    : 0;
  
  const totalTalkTime = calls.reduce((sum, c) => sum + (c.duration || 0), 0);
  const answerRate = totalCalls > 0 ? (completedCalls / totalCalls) * 100 : 0;
  const abandonRate = totalCalls > 0 ? (missedCalls / totalCalls) * 100 : 0;

  return {
    totalCalls,
    activeCalls,
    completedCalls,
    missedCalls,
    avgCallDuration: Math.round(avgCallDuration),
    avgWaitTime: 0, // Would need queue data to calculate
    answerRate: Math.round(answerRate),
    abandonRate: Math.round(abandonRate),
    totalTalkTime,
    peakHour: "14:00", // Would need hourly analysis to calculate
  };
};

// Fallback mock data (only used if API completely fails)
const FALLBACK_MOCK_CASES: HardCollectionCase[] = [
  {
    id: "HC001",
    debtorName: "Alisher Karimov",
    debtorId: "AA1234567",
    accountNumber: "ACC001",
    originalAmount: 5000000,
    currentBalance: 4500000,
    daysPastDue: 45,
    lastPaymentDate: "2024-01-15",
    collectionStage: "pre_legal",
    assignedCollector: "Dilnoza Abdullayeva",
    priority: "high",
    status: { id: 1, code: "active", description: "Active", color: "#16a34a" },
    nextAction: "Telefon qo'ng'iroq qilish",
    nextActionDate: "2024-02-20",
    contactAttempts: 3,
    lastContactDate: "2024-02-15",
    notes: "Qarzdor bilan bog'lanish qiyin",
    createdDate: "2024-01-01",
    updatedDate: "2024-02-15",
    debtorPhone: "+998901234567",
    debtorAddress: "Toshkent sh., Yunusobod t., 1-uy",
    products: [
      {
        id: "PROD001",
        productName: "Uy-joy krediti",
        productType: "mortgage",
        amount: 3000000,
        addedDate: "2024-01-01",
        addedBy: "Sistema",
      },
      {
        id: "PROD002",
        productName: "Shaxsiy kredit",
        productType: "personal_loan",
        amount: 1500000,
        addedDate: "2024-01-01",
        addedBy: "Sistema",
      },
    ],
  },
  {
    id: "HC002",
    debtorName: "Malika Toshmatova",
    debtorId: "BB2345678",
    accountNumber: "ACC002",
    originalAmount: 3000000,
    currentBalance: 2800000,
    daysPastDue: 30,
    lastPaymentDate: "2024-01-30",
    collectionStage: "legal_notice",
    assignedCollector: "Bobur Rahimov",
    priority: "medium",
    status: { id: 1, code: "active", description: "Active", color: "#16a34a" },
    nextAction: "Huquqiy xat yuborish",
    nextActionDate: "2024-02-25",
    contactAttempts: 2,
    lastContactDate: "2024-02-10",
    notes: "To'lov va'dasi berilgan",
    createdDate: "2024-01-05",
    updatedDate: "2024-02-10",
    debtorPhone: "+998907654321",
    debtorAddress: "Samarqand sh., Registon ko'ch., 15-uy",
    products: [
      {
        id: "PROD003",
        productName: "Kredit karta",
        productType: "credit_card",
        amount: 2800000,
        addedDate: "2024-01-05",
        addedBy: "Sistema",
      },
    ],
  },
];

/**
 * Helper function to normalize agent identifiers for matching
 */
const normalizeAgentKey = (value?: string | number | null): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return `id:${value}`;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    return `name:${value.toLowerCase().trim()}`;
  }

  return null;
};

/**
 * Helper function to attach task statistics to field agents
 */
const attachAgentTaskStats = (
  agents: FieldAgent[],
  tasks: FieldVisitTask[],
): FieldAgent[] => {
  if (!agents.length) {
    return [];
  }

  const statsByKey = new Map<
    string,
    { total: number; completed: number; active: number }
  >();

  const upsertStats = (key: string | null, task: FieldVisitTask) => {
    if (!key) return;
    const current = statsByKey.get(key) || { total: 0, completed: 0, active: 0 };
    const updated = {
      total: current.total + 1,
      completed:
        current.completed + (task.status === "completed" ? 1 : 0),
      active:
        current.active +
        (task.status &&
        ["pending", "assigned", "scheduled", "in_progress"].includes(
          task.status,
        )
          ? 1
          : 0),
    };

    statsByKey.set(key, updated);
  };

  tasks.forEach((task) => {
    const idKey = normalizeAgentKey(task.assignedAgentId);
    const nameKey = normalizeAgentKey(task.assignedAgent);

    if (idKey) {
      upsertStats(idKey, task);
    } else {
      upsertStats(nameKey, task);
    }
  });

  return agents.map((agent) => {
    const idKey = normalizeAgentKey(agent.id);
    const nameKey = normalizeAgentKey(agent.name);
    
    // Get stats, prioritizing ID match over name match
    let stats: { total: number; completed: number; active: number } | undefined;
    if (idKey) {
      stats = statsByKey.get(idKey);
    }
    if (!stats && nameKey) {
      stats = statsByKey.get(nameKey);
    }

    const total = stats?.total ?? 0;
    const completed = stats?.completed ?? 0;
    const active = stats?.active ?? 0;

    return {
      ...agent,
      assignedTasks: total,
      activeTasks: active,
      completedTasks: completed,
      successRate: total > 0 ? (completed / total) * 100 : 0,
    };
  });
};

export const useHardCollection = () => {
  const { toast } = useToast();
  const { fieldAgents: contextFieldAgents } = useApp();

  // State
  const [cases, setCases] = useState<HardCollectionCase[]>([]);
  const [metrics, setMetrics] = useState<CollectionMetrics | null>(null);
  const [calls, setCalls] = useState<PhoneCall[]>([]);
  const [callMetrics, setCallMetrics] = useState<CallMetrics | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [queues, setQueues] = useState<CallQueue[]>([]);
  const [fieldAgents, setFieldAgents] = useState<FieldAgent[]>([]);
  const [fieldTasks, setFieldTasks] = useState<FieldVisitTask[]>([]);
  const [fieldReports, setFieldReports] = useState<FieldVisitReport[]>([]);
  const [fieldMetrics, setFieldMetrics] = useState<FieldVisitMetrics | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let fetchedCases: HardCollectionCase[] = [];
      let fetchedTasks: FieldVisitTask[] = [];
      let fetchedFieldAgents: FieldAgent[] = [];
      let backendFieldMetrics: FieldVisitMetrics | null = null;

      // Fetch cases, field visit tasks, and metrics from API
      try {
        console.log("Fetching cases, field visit tasks, and metrics...");
        const [casesResponse, tasksResponse, metricsResponse] = await Promise.all([
          apiClient.get(API_ENDPOINTS.CASES, { limit: 1000 }), // Fetch all cases
          apiClient.get(API_ENDPOINTS.FIELD_VISIT_TASKS),
          apiClient.get(API_ENDPOINTS.FIELD_VISIT_METRICS),
        ]);

        // Handle cases response
        if (casesResponse.success) {
          if (Array.isArray(casesResponse.data)) {
            // Direct array response
            fetchedCases = casesResponse.data as HardCollectionCase[];
          } else if (casesResponse.data && typeof casesResponse.data === 'object' && 'items' in casesResponse.data) {
            // Paginated response
            const paginatedData = casesResponse.data as { items: HardCollectionCase[] };
            fetchedCases = paginatedData.items;
          }
          console.log("Cases loaded from backend:", fetchedCases.length);
          setCases(fetchedCases);
          
          // Calculate collection metrics from fetched cases
          setMetrics(calculateCollectionMetrics(fetchedCases));
        } else {
          console.warn("No cases data in response, using fallback:", casesResponse);
          setCases(FALLBACK_MOCK_CASES);
          setMetrics(calculateCollectionMetrics(FALLBACK_MOCK_CASES));
        }

        if (tasksResponse.success && Array.isArray(tasksResponse.data)) {
          fetchedTasks = tasksResponse.data as FieldVisitTask[];
          console.log("Field visit tasks loaded:", fetchedTasks.length);
          setFieldTasks(fetchedTasks);
        } else {
          console.warn("No field tasks data in response:", tasksResponse);
          setFieldTasks([]);
        }

        // Field agents are provided via AppContext
        fetchedFieldAgents = (Array.isArray(contextFieldAgents) ? contextFieldAgents : []).map((u: any) => ({
          id: u.id,
          name: u.name,
          phone: u.ext || u.emergencyContactNumber || "",
          email: u.email || "",
          status: u.status || "active",
          assignedTasks: 0,
          completedTasks: 0,
          successRate: 0,
          averageVisitTime: 0,
          totalDistance: 0,
          lastActivity: new Date().toISOString(),
        }));
        console.log("Field agents loaded:", fetchedFieldAgents.length);

        setFieldAgents(attachAgentTaskStats(fetchedFieldAgents, fetchedTasks));

        if (metricsResponse.success && metricsResponse.data) {
          backendFieldMetrics = metricsResponse.data as FieldVisitMetrics;
          console.log("Field visit metrics loaded from backend");
          setFieldMetrics(backendFieldMetrics);
        } else {
          console.warn("No field metrics data in response:", metricsResponse);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        // Fallback to mock data for cases if API fails
        setCases(FALLBACK_MOCK_CASES);
        setFieldTasks([]);
        setFieldAgents([]);
      }

      // Fetch call records for call metrics and agents
      try {
        const [callRecordsResponse, usersResponse] = await Promise.all([
          apiClient.get(API_ENDPOINTS.CALL_RECORD).catch(() => ({ success: false, data: [] })),
          apiClient.get(API_ENDPOINTS.USERS).catch(() => ({ success: false, data: [] })),
        ]);

        // Process call records for metrics
        let callRecords: any[] = [];
        if (callRecordsResponse.success && Array.isArray(callRecordsResponse.data)) {
          callRecords = callRecordsResponse.data;
        }

        // Map call records to PhoneCall format for metrics calculation
        const phoneCalls: PhoneCall[] = callRecords.map((record: any) => ({
          id: record.id?.toString() || generateId("CALL"),
          caseId: record.accountId?.toString() || "",
          debtorName: record.account?.fullName || "",
          debtorPhone: record.phoneNumber || record.account?.phone1 || "",
          callType: record.callType || "outbound",
          status: record.disposition === "answered" ? "completed" : "missed",
          startTime: record.createdAt || new Date().toISOString(),
          endTime: record.endTime,
          duration: record.duration || 0,
          agent: record.agent?.name || "",
          agentExtension: record.agent?.ext || "",
          priority: record.priority || "medium",
          callResult: record.disposition === "answered" ? "answered" : "no_answer",
        }));

        setCalls(phoneCalls);
        setCallMetrics(calculateCallMetrics(phoneCalls));

        // Filter call center agents (collectors, team leaders)
        if (usersResponse.success && Array.isArray(usersResponse.data)) {
          const callAgents: Agent[] = usersResponse.data
            .filter((u: any) => 
              u.role?.name === 'collector' || 
              u.role?.name === 'team_leader' ||
              u.role?.level === 3 // Collector level
            )
            .map((u: any) => ({
              id: u.id?.toString() || "",
              name: u.name || "",
              extension: u.ext || "",
              status: u.liveStatus?.toLowerCase() || "offline",
              callsToday: 0, // Would need daily call records
              callsAnswered: 0,
              avgCallDuration: 0,
              totalTalkTime: 0,
              lastActivity: u.lastLogin || new Date().toISOString(),
            }));
          
          setAgents(callAgents);
        } else {
          setAgents([]);
        }
      } catch (error) {
        console.error("Error fetching call data:", error);
        setCalls([]);
        setCallMetrics(calculateCallMetrics([]));
        setAgents([]);
      }

      setQueues([]);

      // Calculate metrics from fetched data
      const todayString = new Date().toDateString();
      const totalTasks = fetchedTasks.length;
      const completedTasks = fetchedTasks.filter((t) => t.status === "completed").length;
      const pendingTasks = fetchedTasks.filter((t) => t.status === "pending").length;
      const inProgressTasks = fetchedTasks.filter((t) => t.status === "in_progress").length;
      const totalAmountCollected = fetchedTasks.reduce(
        (sum, task) => sum + Number(task.actualAmountCollected || 0),
        0,
      );
      const totalPaymentsCollected = fetchedTasks.filter(
        (t) => Number(t.actualAmountCollected || 0) > 0,
      ).length;
      const todayVisits = fetchedTasks.filter(
        (t) => new Date(t.scheduledDate).toDateString() === todayString,
      ).length;
      const activeAgents = fetchedFieldAgents.filter((agent) =>
        ["active", "on_visit"].includes(agent.status),
      ).length;

      if (!backendFieldMetrics) {
        setFieldMetrics({
          totalTasks,
          completedTasks,
          pendingTasks,
          inProgressTasks,
          successRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
          averageVisitTime: 0,
          totalPaymentsCollected,
          totalAmountCollected,
          activeAgents,
          averageResponseTime: 0,
          todayVisits,
        });
      }
      
      setFieldReports([]);
    } catch (err) {
      setError("Ma'lumotlarni yuklashda xatolik yuz berdi");
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  }, [contextFieldAgents]);

  // Make a phone call
  const makeCall = useCallback(
    async (callData: MakeCallForm) => {
      try {
        const newCall: PhoneCall = {
          id: generateId("CALL"),
          caseId: callData.caseId || generateId("HC"),
          debtorName: callData.debtorName,
          debtorPhone: callData.phoneNumber,
          callType: "outbound",
          status: "ringing",
          startTime: new Date().toISOString(),
          agent: "Dilnoza Abdullayeva",
          agentExtension: "101",
          priority: callData.priority,
          notes: callData.notes,
        };

        setCalls((prev) => [newCall, ...prev]);

        toast({
          title: "Qo'ng'iroq boshlandi",
          description: `${callData.debtorName}ga qo'ng'iroq qilinmoqda...`,
        });

        return newCall;
      } catch (err) {
        toast({
          title: "Xatolik",
          description: "Qo'ng'iroq qilishda xatolik yuz berdi",
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast],
  );

  // End a phone call
  const endCall = useCallback(
    async (callId: string) => {
      try {
        setCalls((prev) =>
          prev.map((call) =>
            call.id === callId
              ? {
                  ...call,
                  status: "completed",
                  endTime: new Date().toISOString(),
                  duration: Math.floor(
                    (new Date().getTime() -
                      new Date(call.startTime).getTime()) /
                      1000,
                  ),
                }
              : call,
          ),
        );

        toast({
          title: "Qo'ng'iroq tugadi",
          description: "Qo'ng'iroq muvaffaqiyatli tugallandi",
        });
      } catch (err) {
        toast({
          title: "Xatolik",
          description: "Qo'ng'iroqni tugatishda xatolik yuz berdi",
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast],
  );

  // Update case
  const updateCase = useCallback(
    async (caseId: string, updates: Partial<HardCollectionCase>) => {
      try {
        // Import the caseService dynamically to avoid circular dependencies
        const { caseService } = await import('@/services/caseService');
        
        // Call the API to update the case
        const updatedCase = await caseService.updateCase(caseId, updates);
        
        // Update the local state with the response from the API
        setCases((prev) =>
          prev.map((c) =>
            c.id === caseId
              ? { ...updatedCase, updatedDate: new Date().toISOString() }
              : c,
          ),
        );

        toast({
          title: "Muvaffaqiyat",
          description: "Ish ma'lumotlari yangilandi",
        });
        
        return updatedCase;
      } catch (err) {
        console.error("Error updating case:", err);
        toast({
          title: "Xatolik",
          description: "Ish ma'lumotlarini yangilashda xatolik yuz berdi",
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast],
  );

  // Create field task
  const createFieldTask = useCallback(
    async (taskData: Partial<FieldVisitTask>) => {
      try {
        // Find agent name if agent is assigned
        let agentName = taskData.assignedAgent;
        let agentId = taskData.assignedAgent ? Number(taskData.assignedAgent) : undefined;
        if (agentId && fieldAgents.length > 0) {
          const agent = fieldAgents.find(a => a.id === agentId);
          if (agent) {
            agentName = agent.name;
          }
        }

        // Prepare the request payload for backend API
        const createTaskDto = {
          caseId: String(taskData.caseId), // Convert to string as backend expects
          debtorName: taskData.debtorName,
          debtorPhone: taskData.debtorPhone,
          debtorAddress: taskData.debtorAddress,
          address: (taskData as any).address || taskData.debtorAddress,
          coordinatesLat: taskData.coordinates?.latitude,
          coordinatesLng: taskData.coordinates?.longitude,
          priority: taskData.priority || "medium",
          scheduledDate: taskData.scheduledDate,
          scheduledTime: taskData.scheduledTime,
          visitType: taskData.visitType,
          assignedAgentId: agentId, // Agent ID as number
          assignedAgent: agentName, // Agent display name
          instructions: taskData.instructions,
          expectedAmount: taskData.expectedAmount,
          estimatedDuration: taskData.estimatedDuration || 30,
        };

        // Call backend API to create the task
        console.log("Creating field visit task:", createTaskDto);
        const response = await apiClient.post(API_ENDPOINTS.FIELD_VISIT_TASKS, createTaskDto);

        if (!response.success || !response.data) {
          throw new Error(response.error || "Failed to create field visit task");
        }

        const createdTask = response.data as FieldVisitTask;
        console.log("Field visit task created successfully:", createdTask);

        // Add the new task to the local state
        setFieldTasks((prev) => [createdTask, ...prev]);

        toast({
          title: "Muvaffaqiyat",
          description: "Dala tashrifi vazifasi yaratildi",
        });

        return createdTask;
      } catch (err) {
        console.error("Error creating field visit task:", err);
        toast({
          title: "Xatolik",
          description: err instanceof Error ? err.message : "Dala tashrifi vazifasini yaratishda xatolik yuz berdi",
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast, fieldAgents],
  );

  // Bulk operations
  const bulkCall = useCallback(
    async (caseIds: string[]) => {
      try {
        const selectedCases = cases.filter((c) => caseIds.includes(c.id));
        const casesWithPhone = selectedCases.filter(
          (c) => typeof c.debtorPhone === "string" && c.debtorPhone.trim().length > 0,
        );
        const missingPhones = selectedCases.length - casesWithPhone.length;

        if (selectedCases.length === 0) {
          toast({
            title: "Xatolik",
            description: "Qo'ng'iroq uchun ish tanlanmagan",
            variant: "destructive",
          });
          return;
        }

        if (casesWithPhone.length === 0) {
          toast({
            title: "Xatolik",
            description: "Tanlangan ishlarning hech birida telefon raqami yo'q",
            variant: "destructive",
          });
          return;
        }

        // Create calls for each case
        const newCalls = casesWithPhone.map((caseItem) => ({
          id: generateId("CALL"),
          caseId: caseItem.id,
          debtorName: caseItem.debtorName,
          debtorPhone: caseItem.debtorPhone!,
          callType: "outbound" as const,
          status: "queued" as const,
          startTime: new Date().toISOString(),
          agent: "Dilnoza Abdullayeva",
          agentExtension: "101",
          priority: caseItem.priority,
        }));

        setCalls((prev) => [...newCalls, ...prev]);

        toast({
          title: "Qo'ng'iroqlar boshlandi",
          description:
            missingPhones > 0
              ? `${casesWithPhone.length} ta ishga qo'ng'iroq qilinmoqda, ${missingPhones} ta ishda telefon raqami yo'q`
              : `${casesWithPhone.length} ta ishga qo'ng'iroq qilinmoqda`,
        });
      } catch (err) {
        toast({
          title: "Xatolik",
          description:
            err instanceof Error
              ? err.message
              : "Ommaviy qo'ng'iroqda xatolik yuz berdi",
          variant: "destructive",
        });
      }
    },
    [cases, toast],
  );

  const bulkExport = useCallback(
    async (caseIds: string[]) => {
      try {
        const selectedCases = cases.filter((c) => caseIds.includes(c.id));

        if (selectedCases.length === 0) {
          toast({
            title: "Xatolik",
            description: "Eksport qilish uchun ishlar tanlanmagan",
            variant: "destructive",
          });
          return;
        }

        // Here you would implement the actual export logic
        console.log("Exporting cases:", selectedCases);

        toast({
          title: "Eksport qilinmoqda",
          description: `${selectedCases.length} ta ish eksport qilinmoqda`,
        });
      } catch (err) {
        toast({
          title: "Xatolik",
          description:
            err instanceof Error
              ? err.message
              : "Eksport qilishda xatolik yuz berdi",
          variant: "destructive",
        });
      }
    },
    [cases, toast],
  );

  // Remove case
  const removeCase = useCallback(
    async (caseId: string, reason: string) => {
      try {
        // Remove case from cases
        setCases((prev) => prev.filter((c) => c.id !== caseId));

        // Remove associated calls
        setCalls((prev) => prev.filter((call) => call.caseId !== caseId));

        toast({
          title: "Ish o'chirildi",
          description: `${caseId} ishi muvaffaqiyatli o'chirildi`,
        });
      } catch (err) {
        toast({
          title: "Xatolik",
          description: "Ishni o'chirishda xatolik yuz berdi",
          variant: "destructive",
        });
        throw err;
      }
    },
    [toast],
  );

  // Initialize data on mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    // Data
    cases,
    metrics,
    calls,
    callMetrics,
    agents,
    queues,
    fieldAgents,
    fieldTasks,
    fieldReports,
    fieldMetrics,
    loading,
    error,

    // Actions
    loadData,
    makeCall,
    endCall,
    updateCase,
    createFieldTask,
    bulkCall,
    bulkExport,
    removeCase,

    // Setters (for direct state manipulation if needed)
    setCases,
    setCalls,
    setAgents,
    setFieldTasks,
  };
};
