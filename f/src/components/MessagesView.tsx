import React, { useState, useEffect } from "react";
import { DateRange, Matcher } from "react-day-picker";
import { IMessage, IMessageTemplate } from "../types/message";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Reply,
  Forward,
  Trash2,
  Archive,
  Eye,
  EyeOff,
  Star,
  StarOff,
  Download,
  Paperclip,
  Calendar as CalendarIcon,
  MoreHorizontal,
  Check,
  X,
  Send,
  Settings,
  Plus,
  Play,
} from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "@/types/user";
import { useLanguage } from "../contexts/LanguageContext";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";

const MessagesView: React.FC = () => {
    const { playAudioFile } = useAudioPlayer();
  const { t } = useLanguage();
   const [statusCodes, setStatusCodes] = useState<any[]>([]);
    const [selectedStatusCodeId, setSelectedStatusCodeId] = useState<string>();
  const { toast } = useToast();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "all" | "inbound" | "outbound" | "archived"
  >("all");

  // Sorting
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Selection and bulk operations
  const [selectedMessages, setSelectedMessages] = useState<Set<string>>(
    new Set(),
  );
  const [selectAll, setSelectAll] = useState<boolean>(false);

  // Filtering
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [senderFilter, setSenderFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined); // Use imported DateRange and allow undefined initial state

  // Message details
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [selectedMessageForDetails, setSelectedMessageForDetails] =
    useState<IMessage | null>(null);

  // Templates
  const [templates, setTemplates] = useState<IMessageTemplate[]>([]);
  const [showTemplateDialog, setShowTemplateDialog] = useState<boolean>(false);
  const [newTemplate, setNewTemplate] = useState<Omit<IMessageTemplate, "id">>({
    name: "",
    subject: "",
    body: "",
    category: "general",
    caller: "",
  });

  // Compose/Reply
  const [showComposeDialog, setShowComposeDialog] = useState<boolean>(false);
  const [composeData, setComposeData] = useState<{
    recipient: string;
    subject: string;
    body: string;
    priority: string;
    category: string;
    parentMessageId?: string;
  }>({
    recipient: "",
    subject: "",
    body: "",
    priority: "medium",
    category: "general",
  });

  // Advanced search
  const [showAdvancedSearch, setShowAdvancedSearch] = useState<boolean>(false);
  const [advancedSearchTerms, setAdvancedSearchTerms] = useState<{
    sender: string;
    recipient: string;
    subject: string;
    content: string;
    category: string;
  }>({
    sender: "",
    recipient: "",
    subject: "",
    content: "",
    category: "",
  }); 

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await apiClient.get(API_ENDPOINTS.ALL_NOTIFICATIONS);
        console.log("Notifications Response",res);
        const messagesREC = res.data as IMessage[];
        setMessages(messagesREC); 
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, []);
  
    //         fetch    statuses
    useEffect(() => {
      const fetchStatus = async () => {
        try {
          const statusResponse: ApiResponse = await apiClient.get(
            API_ENDPOINTS.STATUS
          );
          if (statusResponse.success) {
            setStatusCodes(statusResponse.data);
          }
        } catch (err: any) {
          throw err.message || "Something went wrong";
        }
      };
  
      fetchStatus();
    }, []);
    const [open, setOpen] = useState(false);
 const [selected, setSelected] = useState<string[]>([]);

const toggleSelect = (id: string) => {
  setSelected((prev: string[]) =>
    prev.includes(id)
      ? prev.filter((x) => x !== id)
      : [...prev, id]
  );
};


  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       // Simulate API call to fetch messages
  //       await new Promise((resolve) => setTimeout(resolve, 500));
  //       const mockMessages: IMessage[] = [
  //         {
  //           id: "MSG-001",
  //           type: "inbound",
  //           date: "2023-01-15 10:30",
  //           sender: "System Admin",
  //           recipient: null,
  //           title: "New Feature Rollout",
  //           content:
  //             "We're excited to announce the rollout of our new dashboard features. This update includes enhanced analytics, improved user interface, and better performance monitoring capabilities.",
  //           status: "unread",
  //           priority: "high",
  //           category: "announcements",
  //           archived: false,
  //           attachments: [
  //             {
  //               id: "ATT-001",
  //               name: "feature-guide.pdf",
  //               type: "application/pdf",
  //               size: 245760,
  //               url: "/files/feature-guide.pdf",
  //             },
  //           ],
  //         },
  //         {
  //           id: "MSG-002",
  //           type: "outbound",
  //           date: "2023-01-14 14:00",
  //           sender: "John Doe",
  //           recipient: "System Admin",
  //           title: "Issue with Dashboard",
  //           content:
  //             "I'm experiencing issues with the dashboard loading correctly. The charts are not displaying and I'm getting timeout errors.",
  //           status: "read",
  //           priority: "urgent",
  //           category: "support",
  //           archived: false,
  //         },
  //         {
  //           id: "MSG-003",
  //           type: "inbound",
  //           date: "2023-01-13 09:00",
  //           sender: "System Alert",
  //           recipient: null,
  //           title: "Database Maintenance Scheduled",
  //           content:
  //             "Scheduled maintenance will be performed on 2023-01-20 from 2:00 AM to 4:00 AM EST. Please plan accordingly.",
  //           status: "read",
  //           priority: "medium",
  //           category: "maintenance",
  //           archived: false,
  //         },
  //         {
  //           id: "MSG-004",
  //           type: "outbound",
  //           date: "2023-01-12 11:45",
  //           sender: "Jane Smith",
  //           recipient: "Team Leader",
  //           title: "Question about new policy",
  //           content:
  //             "Could you please clarify the new remote work policy? Specifically regarding the hybrid work arrangements.",
  //           status: "read",
  //           priority: "low",
  //           category: "policy",
  //           archived: false,
  //         },
  //         {
  //           id: "MSG-005",
  //           type: "inbound",
  //           date: "2023-01-11 16:00",
  //           sender: "System Admin",
  //           recipient: null,
  //           title: "Security Update Applied",
  //           content:
  //             "Security patch has been successfully deployed. All systems are now running the latest security updates.",
  //           status: "unread",
  //           priority: "high",
  //           category: "security",
  //           archived: false,
  //         },
  //         {
  //           id: "MSG-006",
  //           type: "inbound",
  //           date: "2023-01-10 08:30",
  //           sender: "HR Department",
  //           recipient: null,
  //           title: "Team Building Event",
  //           content:
  //             "Join us for our quarterly team building event next Friday. Location and details attached.",
  //           status: "read",
  //           priority: "low",
  //           category: "events",
  //           archived: true,
  //           attachments: [
  //             {
  //               id: "ATT-002",
  //               name: "event-details.pdf",
  //               type: "application/pdf",
  //               size: 156432,
  //               url: "/files/event-details.pdf",
  //             },
  //           ],
  //         },
  //       ];

  //       const mockTemplates: IMessageTemplate[] = [
  //         {
  //           id: "TPL-001",
  //           name: "Welcome Message",
  //           subject: "Welcome to the Team!",
  //           body: "Welcome to our team! We're excited to have you aboard.",
  //           category: "onboarding",
  //         },
  //         {
  //           id: "TPL-002",
  //           name: "Meeting Reminder",
  //           subject: "Meeting Reminder - [Date]",
  //           body: "This is a reminder about our upcoming meeting scheduled for [Date] at [Time].",
  //           category: "reminders",
  //         },
  //         {
  //           id: "TPL-003",
  //           name: "Policy Update",
  //           subject: "Policy Update - [Policy Name]",
  //           body: "We're updating our [Policy Name] policy. Please review the attached document.",
  //           category: "policy",
  //         },
  //         {
  //           id: "TPL-004",
  //           name: "System Maintenance",
  //           subject: "Scheduled System Maintenance",
  //           body: "We will be performing system maintenance on [Date] from [Start Time] to [End Time].",
  //           category: "maintenance",
  //         },
  //       ];

  //       setMessages(mockMessages);
  //       setFilteredMessages(mockMessages);
  //       setTemplates(mockTemplates);
  //     } catch (err) {
  //       setError("Failed to fetch messages.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchData();
  // }, []);

  useEffect(() => {
    let currentMessages = messages;

    // Tab filtering
    if (activeTab === "inbound") {
      currentMessages = currentMessages.filter(
        (msg) => msg.type === "inbound" && !msg.archived,
      );
    } else if (activeTab === "outbound") {
      currentMessages = currentMessages.filter(
        (msg) => msg.type === "outbound" && !msg.archived,
      );
    } else if (activeTab === "archived") {
      currentMessages = currentMessages.filter((msg) => msg.archived);
    } else {
      currentMessages = currentMessages.filter((msg) => !msg.archived);
    }

    // Status filtering
    if (statusFilter !== "all") {
      currentMessages = currentMessages.filter(
        (msg) => msg.status === statusFilter,
      );
    }

    // Priority filtering
    if (priorityFilter !== "all") {
      currentMessages = currentMessages.filter(
        (msg) => msg.priority === priorityFilter,
      );
    }

    // Category filtering
    if (categoryFilter !== "all") {
      currentMessages = currentMessages.filter(
        (msg) => msg.category === categoryFilter,
      );
    }

    // Sender filtering
    if (senderFilter !== "all") {
      currentMessages = currentMessages.filter(
        (msg) => msg.sender === senderFilter,
      );
    }

    // Date range filtering
    if (dateRange?.from || dateRange?.to) {
      // Use optional chaining for undefined check
      currentMessages = currentMessages.filter((msg) => {
        const msgDate = new Date(msg.date);
        if (dateRange.from && msgDate < dateRange.from) return false;
        if (dateRange.to && msgDate > dateRange.to) return false;
        return true;
      });
    }

    // Basic search
    if (searchTerm) {
      currentMessages = currentMessages.filter(
        (msg) =>
          msg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          msg.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (msg.recipient &&
            msg.recipient.toLowerCase().includes(searchTerm.toLowerCase())) ||
          msg.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          msg.content.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply sorting
    if (sortColumn) {
      currentMessages = [...currentMessages].sort((a, b) => {
        const aValue = a[sortColumn as keyof IMessage];
        const bValue = b[sortColumn as keyof IMessage];

        if (aValue == null || bValue == null) {
          return 0;
        }

        let comparison = 0;
        if (typeof aValue === "string" && typeof bValue === "string") {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === "number" && typeof bValue === "number") {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return sortOrder === "asc" ? comparison : -comparison;
      });
    }

    setFilteredMessages(currentMessages);
  }, [
    messages,
    activeTab,
    searchTerm,
    statusFilter,
    priorityFilter,
    categoryFilter,
    senderFilter,
    dateRange,
    advancedSearchTerms,
    sortColumn,
    sortOrder,
  ]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSort = (columnName: string) => {
    if (columnName === sortColumn) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnName);
      setSortOrder("asc");
    }
  };

  const getSortIcon = (columnName: string) => {
    if (columnName === sortColumn) {
      return sortOrder === "asc" ? (
        <ChevronUp className="h-4 w-4" />
      ) : (
        <ChevronDown className="h-4 w-4" />
      );
    }
    return null;
  };
  // Selection handlers
  const handleSelectMessage = (messageId: string) => {
    const newSelected = new Set(selectedMessages);
    if (newSelected.has(messageId)) {
      newSelected.delete(messageId);
    } else {
      newSelected.add(messageId);
    }
    setSelectedMessages(newSelected);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedMessages(new Set());
    } else {
      setSelectedMessages(new Set(filteredMessages.map((msg) => msg.id)));
    }
    setSelectAll(!selectAll);
  };

  // Message actions
  const handleMarkAsRead = (messageIds: string[]) => {
    
    setMessages((prev) =>
      prev.map((msg) =>
        messageIds.includes(msg.id) ? { ...msg, status: "read" as const } : msg,
      ),
    );
    toast({ title: t("message.messages_marked_as_read") });
  };

  const handleMarkAsUnread = (messageIds: string[]) => {
    
    setMessages((prev) =>
      prev.map((msg) =>
        messageIds.includes(msg.id)
          ? { ...msg, status: "unread" as const }
          : msg,
      ),
    );
    toast({ title: t("message.messages_marked_as_unread") });
  };

  const handleArchive = (messageIds: string[]) => {
    
    setMessages((prev) =>
      prev.map((msg) =>
        messageIds.includes(msg.id) ? { ...msg, archived: true } : msg,
      ),
    );
    setSelectedMessages(new Set());
    toast({ title: t("message.messages_archived") });
  };

  const handleUnarchive = (messageIds: string[]) => {
    
    setMessages((prev) =>
      prev.map((msg) =>
        messageIds.includes(msg.id) ? { ...msg, archived: false } : msg,
      ),
    );
    setSelectedMessages(new Set());
    toast({ title: t("message.messages_restored") });
  };

  const handleDelete = (messageIds: string[]) => {
    
    setMessages((prev) => prev.filter((msg) => !messageIds.includes(msg.id)));
    setSelectedMessages(new Set());
    toast({ title: t("message.messages_deleted") });
  };

  const handleReply = (message: IMessage) => {
    setComposeData({
      recipient: message.sender,
      subject: message.title.startsWith("Re:")
        ? message.title
        : `Re: ${message.title}`,
      body: `\n\n---\nOn ${message.date}, ${message.sender} wrote:\n${message.content}`,
      priority: "medium",
      category: message.category,
      parentMessageId: message.id,
    });
    setShowComposeDialog(true);
  };

  const handleForward = (message: IMessage) => {
    setComposeData({
      recipient: "",
      subject: message.title.startsWith("Fwd:")
        ? message.title
        : `Fwd: ${message.title}`,
      body: `\n\n---\nForwarded message from ${message.sender}:\n${message.content}`,
      priority: "medium",
      category: message.category,
    });
    setShowComposeDialog(true);
  };
  
    const [users, setUsers] = useState<User[]>();
useEffect(() => {
  fetchData();
}, []);

const fetchData = async () => {
  
  try {
    setLoading(true);


    // Fetch users & filter by departmentId
    const userResponse: ApiResponse = await apiClient.get(
      API_ENDPOINTS.USERS
    );

    if (userResponse.success) {
  const allUsers = userResponse.data;

  // Find the logged-in user in the fetched users list
  const loggedInUser = allUsers.find(
    (u: any) => u.id.toString() === user?.id.toString()
  );

  if (!loggedInUser) {
    setUsers([]); // If not found, return empty
    return;
  }

  // Filter only users in the same department
  const filteredUsers = allUsers.filter(
    (u: any) => u.departmentId === loggedInUser.departmentId
  );

  setUsers(filteredUsers);
}

  } catch (err) {
    setError(t("message.failed_to_fetch_access_level_data"));
  } finally {
    setLoading(false);
  }
};


//   const handleSendMessage = async () => {
    
//   try {
//     // Simulate API delay
//     await new Promise((resolve) => setTimeout(resolve, 1000));

//     if (!Array.isArray(selected) || selected.length === 0) {
//       toast({ title: t("message.message_no_users_selected"), variant: "destructive" });
//       return;
//     }

//     const createdMessages: IMessage[] = [];

//     for (const userId of selected) {
//       const CurrentUser = users?.find(
//     (u: any) => u.id.toString() === userId.toString()
//   );
//       const newMessage: IMessage = {
//         id: `MSG-${Date.now()}-${userId}`,
//         type: "outbound",
//         date: new Date().toISOString(),
//         sender:user?.name || "",
//         recipient: CurrentUser?.name,
//         title: composeData.subject,
//         content: composeData.body,
//         status: "read",
//         priority: composeData.priority as any,
//         category: composeData.category,
//         archived: false,
//         parentMessageId: composeData.parentMessageId,
//         caller: "",
//       };

//       const payload = {
//         type: "outbound",
//         sender: user?.name,
//         recipient: CurrentUser?.name || "",
//         title: composeData.subject,
//         content: composeData.body,
//         status: "unread",
//         priority: composeData.priority,
//         category: composeData.category,
//         archived: false,
//         attachments: [],
//         userId: userId.toString(), // ✔ Loop value as userId
//         caller: "",
//       };

//       console.log("📨 Sending Notification Payload:", payload);

//       // Backend API call
//       await apiClient.post(API_ENDPOINTS.ALL_NOTIFICATIONS, payload);

//       createdMessages.push(newMessage);
//     }

//     // Add ALL messages to state at once (efficient) 
//     setMessages((prev) => [...createdMessages, ...prev]);

//     // Reset UI
//     setShowComposeDialog(false);
//     setComposeData({
//       recipient: "",
//       subject: "",
//       body: "",
//       priority: "medium",
//       category: "general",
//     });

//     toast({ title: t("message.messages_sent_successfully") });
//   } catch (error) {
//     console.error(error);
//     toast({ title: t("message.failed_to_send_messages"), variant: "destructive" });
//   }
// };

const handleSendMessage = async () => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!Array.isArray(selected) || selected.length === 0) {
      toast({
        title: t("message.message_no_users_selected"),
        variant: "destructive",
      });
      return;
    }

    const payload = {
      type: "outbound",
      sender: user?.name || "Admin",
      title: composeData.subject,
      content: composeData.body,
      priority: composeData.priority,
      category: composeData.category,
      attachments: [],
      userIds: selected.map((id) => Number(id)), 
      caller: "",
    };

    console.log("📨 Sending Notification Payload:", payload);

    await apiClient.post(API_ENDPOINTS.ALL_NOTIFICATIONS, payload);

    setShowComposeDialog(false);
    setComposeData({
      recipient: "",
      subject: "",
      body: "",
      priority: "medium",
      category: "general",
    });

    toast({ title: t("message.messages_sent_successfully") });
  } catch (error) {
    console.error(error);
    toast({
      title: t("message.failed_to_send_messages"),
      variant: "destructive",
    });
  }
};


  const handleCreateTemplate = () => {
    
    const template: IMessageTemplate = {
      id: `TPL-${Date.now()}`,
      ...newTemplate,
    };
    setTemplates((prev) => [...prev, template]);
    setNewTemplate({ name: "", subject: "", body: "", category: "general",caller:"" });
    setShowTemplateDialog(false);
    toast({ title: t("message.template_created_successfully") });
  };

  const handleUseTemplate = (template: IMessageTemplate) => {
    setComposeData((prev) => ({
      ...prev,
      subject: template.subject,
      body: template.body,
      category: template.category,
    }));
    setShowComposeDialog(true);
  };

  // Get unique values for filters
  const uniqueSenders = [...new Set(messages.map((msg) => msg.sender))];
  const uniqueCategories = [...new Set(messages.map((msg) => msg.category))];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
 // Mark notification as read
  const markAsRead = async (id: string) => {
    try {
        const res=await apiClient.patch(API_ENDPOINTS.MARK_READ(id));

    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };
  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      announcements: "bg-blue-100 text-blue-800",
      support: "bg-purple-100 text-purple-800",
      maintenance: "bg-orange-100 text-orange-800",
      policy: "bg-indigo-100 text-indigo-800",
      security: "bg-red-100 text-red-800",
      events: "bg-green-100 text-green-800",
      general: "bg-gray-100 text-gray-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };
const allIds = users?.map(u => u.id) ?? []

const isAllSelected =
  allIds.length > 0 && allIds.every(id => selected.includes(id))

const toggleSelectAll = () => {
  if (isAllSelected) {
    setSelected([]) // unselect all
  } else {
    setSelected(allIds) // select all
  }
}

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">{t("button.messages")}</h1>
          <p className="text-gray-600">
            {t("label.view_and_manage_internal_system_messages")}
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog
            open={showTemplateDialog}
            onOpenChange={setShowTemplateDialog}
          >
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                {t("button.templates")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t("label.message_templates")}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => (
                    <Card
                      key={template.id}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-sm">
                            {template.name}
                          </CardTitle>
                          <Badge variant="secondary" className="text-xs">
                            {template.category}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-gray-600 mb-2">
                          {template.subject}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {template.body}
                        </p>
                        <Button
                          size="sm"
                          className="mt-2"
                          onClick={() => handleUseTemplate(template)}
                        >
                          {t("button.use_template")}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <Separator />
                <div className="space-y-4">
                  <h3 className="font-semibold">{t("label.create_new_template")}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="template-name">{t("label.template_name")}</Label>
                      <Input
                        id="template-name"
                        value={newTemplate.name}
                        onChange={(e) =>
                          setNewTemplate((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder={t("label.enter_template_name")}
                      />
                    </div>
                    <div>
                      <Label htmlFor="template-category">{t("label.category")}</Label>
                      <Select
                        value={newTemplate.category}
                        onValueChange={(value) =>
                          setNewTemplate((prev) => ({
                            ...prev,
                            category: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("label.select_category")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">{t("label.general")}</SelectItem>
                          <SelectItem value="onboarding">{t("label.onboarding")}</SelectItem>
                          <SelectItem value="reminders">{t("label.reminders")}</SelectItem>
                          <SelectItem value="policy">{t("label.policy")}</SelectItem>
                          <SelectItem value="maintenance">
                            {t("button.maintenance")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="template-subject">{t("label.subject")}</Label>
                    <Input
                      id="template-subject"
                      value={newTemplate.subject}
                      onChange={(e) =>
                        setNewTemplate((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      placeholder={t("label.enter_subject")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="template-body">{t("label.body")}</Label>
                    <Textarea
                      id="template-body"
                      value={newTemplate.body}
                      onChange={(e) =>
                        setNewTemplate((prev) => ({
                          ...prev,
                          body: e.target.value,
                        }))
                      }
                      placeholder={t("label.enter_message_body")}
                      rows={4}
                    />
                  </div>
                  <Button onClick={handleCreateTemplate} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("button.create_template")}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
 
          <Dialog open={showComposeDialog} onOpenChange={setShowComposeDialog}>
            <DialogTrigger asChild>
              <Button>
                <Send className="h-4 w-4 mr-2" />
                {t("button.compose")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t("label.compose_message")}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* <div>
                    <Label htmlFor="recipient">Recipient</Label>
                    <Input
                      id="recipient"
                      value={composeData.recipient}
                      onChange={(e) =>
                        setComposeData((prev) => ({
                          ...prev,
                          recipient: e.target.value,
                        }))
                      }
                      placeholder="Enter recipient"
                    />
                  </div> */}
                   <div className="space-y-2">
      <Label>{t("label.recipient_list")}</Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between"
          >
            {selected.length === 0
              ? "Select recipient list"
              : `${selected.length} selected`}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-64 p-2 space-y-2">
  
  {/* Select All */}
  <div className="flex items-center space-x-2 p-1 font-medium border-b pb-2">
    <Checkbox
      checked={isAllSelected}
      onCheckedChange={toggleSelectAll}
    />
    <span>Select all recipients</span>
  </div>

  {/* Individual users */}
  {users?.map((status) => (
    <div
      key={status.id}
      className="flex items-center space-x-2 p-1 hover:bg-accent rounded"
    >
      <Checkbox
        checked={selected.includes(status.id)}
        onCheckedChange={() => toggleSelect(status.id)}
      />
      <span>{status.name}</span>
    </div>
  ))}
</PopoverContent>

      </Popover>
    </div>
                                 
                  <div>
                    <Label htmlFor="priority">{t("label.priority")}</Label>
                    <Select
                      value={composeData.priority}
                      onValueChange={(value) =>
                        setComposeData((prev) => ({ ...prev, priority: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">{t("label.low")}</SelectItem>
                        <SelectItem value="medium">{t("label.medium")}</SelectItem>
                        <SelectItem value="high">{t("label.high")}</SelectItem>
                        <SelectItem value="urgent">{t("label.urgent")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="subject">{t("label.subject")}</Label>
                    <Input
                      id="subject"
                      value={composeData.subject}
                      onChange={(e) =>
                        setComposeData((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      placeholder={t("label.enter_subject")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">{t("label.category")}</Label>
                    <Select
                      value={composeData.category}
                      onValueChange={(value) =>
                        setComposeData((prev) => ({ ...prev, category: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("label.select_category")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">{t("label.general")}</SelectItem>
                        <SelectItem value="announcements">
                          {t("label.announcements")}
                        </SelectItem>
                        <SelectItem value="support">{t("label.support")}</SelectItem>
                        <SelectItem value="maintenance">{t("button.maintenance")}</SelectItem>
                        <SelectItem value="policy">{t("label.policy")}</SelectItem>
                        <SelectItem value="security">{t("button.security")}</SelectItem>
                        <SelectItem value="events">{t("label.events")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="body">{t("label.message_body")}</Label>
                  <Textarea
                    id="body"
                    value={composeData.body}
                    onChange={(e) =>
                      setComposeData((prev) => ({
                        ...prev,
                        body: e.target.value,
                      }))
                    }
                    placeholder={t("label.enter_your_message")}
                    rows={6}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowComposeDialog(false)}
                  >
                    {t("button.cancel")}
                  </Button>
                  <Button onClick={handleSendMessage}>
                    <Send className="h-4 w-4 mr-2" />
                    {t("button.send_message")}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder={t("label.search_messages")}
              value={searchTerm}
              onChange={handleSearchChange}
              className="max-w-sm"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
          >
            <Search className="h-4 w-4 mr-2" />
            {t("button.advanced_search")}
          </Button>
        </div>

        {showAdvancedSearch && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("button.advanced_search")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="adv-sender">{t("label.sender")}</Label>
                  <Input
                    id="adv-sender"
                    value={advancedSearchTerms.sender}
                    onChange={(e) =>
                      setAdvancedSearchTerms((prev) => ({
                        ...prev,
                        sender: e.target.value,
                      }))
                    }
                    placeholder={t("label.search_by_sender")}
                  />
                </div>
                <div>
                  <Label htmlFor="adv-recipient">{t("label.recipient")}</Label>
                  <Input
                    id="adv-recipient"
                    value={advancedSearchTerms.recipient}
                    onChange={(e) =>
                      setAdvancedSearchTerms((prev) => ({
                        ...prev,
                        recipient: e.target.value,
                      }))
                    }
                    placeholder={t("label.search_by_recipient")}
                  />
                </div>
                <div>
                  <Label htmlFor="adv-subject">{t("label.subject")}</Label>
                  <Input
                    id="adv-subject"
                    value={advancedSearchTerms.subject}
                    onChange={(e) =>
                      setAdvancedSearchTerms((prev) => ({
                        ...prev,
                        subject: e.target.value,
                      }))
                    }
                    placeholder={t("label.search_by_subject")}
                  />
                </div>
                <div>
                  <Label htmlFor="adv-content">{t("label.content")}</Label>
                  <Input
                    id="adv-content"
                    value={advancedSearchTerms.content}
                    onChange={(e) =>
                      setAdvancedSearchTerms((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                    placeholder={t("label.search_by_content")}
                  />
                </div>
                <div>
                  <Label htmlFor="adv-category">{t("label.category")}</Label>
                  <Select
                    value={advancedSearchTerms.category}
                    onValueChange={(value) =>
                      setAdvancedSearchTerms((prev) => ({
                        ...prev,
                        category: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_category")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("label.all_categories")}</SelectItem>
                      {uniqueCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t("label.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_status")}</SelectItem>
              <SelectItem value="read">{t("label.read")}</SelectItem>
              <SelectItem value="unread">{t("label.unread")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t("label.priority")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_priority")}</SelectItem>
              <SelectItem value="urgent">{t("label.urgent")}</SelectItem>
              <SelectItem value="high">{t("label.high")}</SelectItem>
              <SelectItem value="medium">{t("label.medium")}</SelectItem>
              <SelectItem value="low">{t("label.low")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t("label.category")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_categories")}</SelectItem>
              {uniqueCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={senderFilter} onValueChange={setSenderFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t("label.sender")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_senders")}</SelectItem>
              {uniqueSenders.map((sender) => (
                <SelectItem key={sender} value={sender}>
                  {sender}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {t("button.date_range")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange} // Use the state setter directly
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>

          {(statusFilter !== "all" ||
            priorityFilter !== "all" ||
            categoryFilter !== "all" ||
            senderFilter !== "all" ||
            dateRange?.from ||
            dateRange?.to) && ( // Use optional chaining for undefined check
            <Button
              variant="outline"
              onClick={() => {
                setStatusFilter("all");
                setPriorityFilter("all");
                setCategoryFilter("all");
                setSenderFilter("all");
                setDateRange(undefined); // Reset to undefined
              }}
            >
              {t("button.clear_filters")}
            </Button>
          )}
        </div>
      </div>

      {/* Messages Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as any)}
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">{t("label.all_messages")}</TabsTrigger>
          <TabsTrigger value="inbound">{t("label.inbound")}</TabsTrigger>
          <TabsTrigger value="outbound">{t("label.outbound")}</TabsTrigger>
          <TabsTrigger value="archived">{t("label.archived")}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <MessagesTable />
        </TabsContent>
        <TabsContent value="inbound" className="space-y-4">
          <MessagesTable />
        </TabsContent>
        <TabsContent value="outbound" className="space-y-4">
          <MessagesTable />
        </TabsContent>
        <TabsContent value="archived" className="space-y-4">
          <MessagesTable />
        </TabsContent>
      </Tabs>

      {/* Message Detail Dialog */}
      <Dialog
        open={!!selectedMessageForDetails}
        onOpenChange={() => setSelectedMessageForDetails(null)}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{t("label.message_details")}</DialogTitle>
          </DialogHeader>
          {selectedMessageForDetails && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">{t("label.from")}</Label>
                  <p className="text-sm">{selectedMessageForDetails.sender}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">{t("label.to")}</Label>
                  <p className="text-sm">
                    {selectedMessageForDetails.recipient || "All Users"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">{t("button.label_date")}</Label>
                  <p className="text-sm">
                    {format(new Date(selectedMessageForDetails.date), "PPpp")}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">{t("label.priority")}</Label>
                  <Badge
                    className={getPriorityColor(
                      selectedMessageForDetails.priority,
                    )}
                  >
                    {selectedMessageForDetails.priority}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">{t("label.category")}</Label>
                  <Badge
                    className={getCategoryColor(
                      selectedMessageForDetails.category,
                    )}
                  >
                    {selectedMessageForDetails.category}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">{t("label.status")}</Label>
                  <Badge
                    variant={
                      selectedMessageForDetails.status === "read"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {selectedMessageForDetails.status}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">

              <div>
                <Label className="text-sm font-medium">{t("label.subject")}</Label>
                <p className="text-sm font-semibold">
                  {selectedMessageForDetails.caller}
                </p>
              </div>
                 <div>
                <Label className="text-sm font-medium">{t("label.result")}</Label>
                <p className="text-sm font-semibold">
                  {selectedMessageForDetails.title}
                </p>
              </div>
              </div>
             <div>
      <Label className="text-sm font-medium">{t("label.content")}</Label>
      <div className="bg-gray-50 p-4 rounded-lg space-y-2">
        {(() => {
          const playMatch = selectedMessageForDetails.content.match(
            /\[PLAY:(.*?)\|(.*?)\|(.*?)\]/
          );
          const callInfo = playMatch
            ? {
                id: playMatch[1],
                campaignId: playMatch[2],
                phoneNumber: playMatch[3],
              }
            : null;

          const displayContent = selectedMessageForDetails.content.replace(
            /\[PLAY:.*?\|.*?\|.*?\]/,
            ""
          );

          return (
            <>
              <p className="text-sm whitespace-pre-wrap">{displayContent}</p>

              {callInfo && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => playAudioFile(callInfo)}
                >
                  <Play className="h-4 w-4 mr-1" />
                  {t("button.play_recording")}
                </Button>
              )}
            </>
          );
        })()}
      </div>
    </div>
              {selectedMessageForDetails.attachments &&
                selectedMessageForDetails.attachments.length > 0 && (
                  <div>
                    <Label className="text-sm font-medium">{t("label.attachments")}</Label>
                    <div className="space-y-2">
                      {selectedMessageForDetails.attachments.map(
                        (attachment) => (
                          <div
                            key={attachment.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                          >
                            <div className="flex items-center gap-2">
                              <Paperclip className="h-4 w-4" />
                              <span className="text-sm">{attachment.name}</span>
                              <span className="text-xs text-gray-500">
                                ({(attachment.size / 1024).toFixed(1)} {t("label.kb")}
                              </span>
                            </div>
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-2" />
                              {t("button.call_log_actions_download_button")}
                            </Button>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleReply(selectedMessageForDetails)}
                >
                  <Reply className="h-4 w-4 mr-2" />
                  {t("button.reply")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleForward(selectedMessageForDetails)}
                >
                  <Forward className="h-4 w-4 mr-2" />
                  {t("button.forward")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleArchive([selectedMessageForDetails.id])}
                >
                  <Archive className="h-4 w-4 mr-2" />
                  {t("button.archive")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );

  function MessagesTable() {
    
    if (loading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-gray-500">{t("label.loading_messages")}</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-red-500">{error}</div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Bulk Actions */}
        {selectedMessages.size > 0 && (
          <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg">
            <span className="text-sm text-blue-700">
              {selectedMessages.size} {t("label.message")}
              {selectedMessages.size > 1 ? "s" : ""} {t("label.selected")}
            </span>
            <div className="flex gap-2 ml-auto">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleMarkAsRead(Array.from(selectedMessages))}
              >
                <Eye className="h-4 w-4 mr-2" />
                {t("button.mark_as_read")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleMarkAsUnread(Array.from(selectedMessages))}
              >
                <EyeOff className="h-4 w-4 mr-2" />
                {t("button.mark_as_unread")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleArchive(Array.from(selectedMessages))}
              >
                <Archive className="h-4 w-4 mr-2" />
                {t("button.archive")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDelete(Array.from(selectedMessages))}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t("button.label_delete")}
              </Button>
            </div>
          </div>
        )}

        {/* Messages Table */}
        <div className="rounded-md border bg-card  hover:bg-card ">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectAll}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("status")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.status")}
                    {getSortIcon("status")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("type")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.type_1k7dm")}
                    {getSortIcon("type")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("date")}
                >
                  <div className="flex items-center gap-2">
                    {t("button.label_date")}
                    {getSortIcon("date")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("sender")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.sender")}
                    {getSortIcon("sender")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("recipient")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.recipient")}
                    {getSortIcon("recipient")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("title")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.subject")}
                    {getSortIcon("title")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("priority")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.priority")}
                    {getSortIcon("priority")}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort("category")}
                >
                  <div className="flex items-center gap-2">
                    {t("label.category")}
                    {getSortIcon("category")}
                  </div>
                </TableHead>
                <TableHead className="w-12">{t("button.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMessages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    <div className="text-gray-500">{t("label.no_messages_found")}</div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredMessages.map((message) => (
                  <TableRow
                    key={message.id}
                    className={`cursor-pointer hover:bg-gray-50 ${
                      message.status === "unread" ? "bg-blue-50" : ""
                    }`}
                    onClick={() => {
                      setSelectedMessageForDetails(message);
                      if (message.status === "unread") {
                        handleMarkAsRead([message.id]);
                      }
                    }}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedMessages.has(message.id)}
                        onCheckedChange={() => handleSelectMessage(message.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {message.status === "unread" ? (
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        ) : (
                          <div className="w-2 h-2 bg-transparent rounded-full" />
                        )}
                        <span className="text-sm">{message.status}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          message.type === "inbound" ? "default" : "secondary"
                        }
                      >
                        {message.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {format(new Date(message.date), "MMM dd, yyyy")}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(new Date(message.date), "HH:mm")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">
                        {message.sender}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {message.recipient || "All Users"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{message.title}</div>
                      <div className="text-xs text-gray-500 truncate max-w-xs">
                        {message.content}
                      </div>
                      {message.attachments &&
                        message.attachments.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Paperclip className="h-3 w-3 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              {message.attachments.length} {t("label.attachment")}
                              {message.attachments.length > 1 ? "s" : ""}
                            </span>
                          </div>
                        )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(message.priority)}>
                        {message.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getCategoryColor(message.category)}>
                        {message.category}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleReply(message)}
                          >
                            <Reply className="h-4 w-4 mr-2" />
                            {t("button.reply")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleForward(message)}
                          >
                            <Forward className="h-4 w-4 mr-2" />
                            {t("button.forward")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleMarkAsRead([message.id])}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            {t("button.mark_as_read")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleMarkAsUnread([message.id])}
                          >
                            <EyeOff className="h-4 w-4 mr-2" />
                            {t("button.mark_as_unread")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleArchive([message.id])}
                          >
                            <Archive className="h-4 w-4 mr-2" />
                            {t("button.archive")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete([message.id])}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("button.label_delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }
};

export default MessagesView;
