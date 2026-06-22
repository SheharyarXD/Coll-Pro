import React, { useState, useEffect } from "react";
import { Trash2, Copy } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Toast } from "@radix-ui/react-toast";
import { useAuth } from "@/contexts/AuthContext";
import { smsApi } from "@/lib/sms-api";
import { ApiResponse } from "@/types/api.ts";
import { Branch } from "@/Interfaces/Branch.interface";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { SenderId } from "../types/sms";
import jsPDF from "jspdf";
import html2pdf from "html2pdf.js";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { smsTemplateService } from "../services/smsTemplateService";
import { SmsTemplate } from "@/types/sms-template";
import { User } from "@/types/user";
import { Keyword } from "@/Interfaces/Keyword.interface";
import { Pencil } from "lucide-react";
import { ReportSummary } from "@/Interfaces/SMSReport.interface";
import { SmsReportData } from "@/Interfaces/SMSReport.interface";
import { SmsMessage } from "@/Interfaces/SMSReport.interface";
import { useApp } from "@/contexts/AppContext.tsx";
import { useLanguage } from "../contexts/LanguageContext";
const SMSSettings: React.FC = () => {
  const { t } = useLanguage();
  const { clients } = useApp();
  //         For SMS Template
  const [templateText, setTemplateText] = useState<string>("");
  const [senderIds, setSenderIds] = useState<SenderId[]>([]);
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [templateName, setTemplateName] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [selectedParameter, setSelectedParameter] = useState<string>("");
  const [requiresPtpChecked, setRequiresPtpChecked] = useState<boolean>(false);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [users, setUsers] = useState<User[] | []>([]);
  const resetForm = () => {
    
    setTemplateName("");
    setTemplateText("");
    setSelectedTemplateId(null);
    setSelectedClientId("");
    setSelectedGroupId(null);
    setSelectedParameter("");
    setRequiresPtpChecked(false);
  };

  //         For Bulk SMS
  const [bulktemplates, setBulkTemplates] = useState<SmsTemplate[]>([]);
  const [selectedBulkTemplateId, setSelectedBulkTemplateId] = useState<
    string | null
  >(null);
  const [selectedBulkClientId, setSelectedBulkClientId] = useState<string>("");
  const [bulktemplateText, setBulkTemplateText] = useState<string>("");
  const [sendImmediatelyChecked, setSendImmediatelyChecked] =
    useState<boolean>(false);
  const [requestDeliveryReportChecked, setRequestDeliveryReportChecked] =
    useState<boolean>(false);
  const [excludeOptedOutNumbersChecked, setExcludeOptedOutNumbersChecked] =
    useState<boolean>(false);
  const [sendBulkDate, setSendBulkDate] = useState<string | null>("");
  const [sendBulkTime, setSendBulkTime] = useState<string | null>("");
  const [statusCodes, setStatusCodes] = useState<any[]>([]);
  const [selectedStatusCodeId, setSelectedStatusCodeId] = useState<string>();
  const [bulkconnections, setBulkConnections] = useState<any[]>([]);
  const [selectedBulkConnectionsId, setSelectedBulkConnectionsId] =
    useState<string>();

  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [keywordName, setKeywordName] = useState("");
  const [description, setDescription] = useState("");
  const { user } = useAuth();

  /////       for Accounts Fetch bulk sms

  const [accounts, setAccounts] = useState([] as any[]);
  const [accountsParam, setAccountsParam] = useState([] as any[]);
  const accountColumns =
    accountsParam.length > 0 ? Object.keys(accountsParam[0]) : [];
  const [selectedColumn, setSelectedColumn] = useState<string>("");

  // Fetch all keywords
  const fetchKeywords = async () => {
    try {
      const res = await apiClient.get(API_ENDPOINTS.KEYWORDS);

      if (res && (res as any).success) {
        const data = (res as any).data as Keyword[];
        setKeywords(data);
      }
    } catch (error) {
      console.error("Error fetching keywords:", error);
    }
  };
  useEffect(() => {
    fetchKeywords();
  }, []);

  // Add new keyword
  const handleAddKeyword = async () => {
    
    if (!keywordName.trim()) {
      alert("Keyword name required");
      return;
    }

    try {
      const res = await apiClient.post(API_ENDPOINTS.KEYWORDS, {
        keywordName,
        description,
      });

      if (res.success) {
        alert("Keyword added successfully");
        setKeywordName("");
        setDescription("");
        fetchKeywords();
      }
    } catch (error) {
      console.error(error);
      alert("Error adding keyword");
    }
  };

  // Delete keyword
  const handleDeleteKeyword = async (id: number) => {
    
    try {
      await apiClient.delete(`${API_ENDPOINTS.KEYWORDS}/${id}`);
      setKeywords((prev) => prev.filter((k) => k.id !== id));
      alert("Keyword deleted successfully");
    } catch (error) {
      alert("Failed to delete keyword");
    }
  };

  // Copy to clipboard
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`Copied ${text}`);
  };

  const maxCharacters = 1600;

  //                fetch Connections
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const data: any = await smsApi.list();

        setBulkConnections(
          data.map((conn: any) => ({
            id: String(conn.id),
            name: conn.name,
            endpoint: conn.endpoint,
          }))
        );
      } catch (error: any) {
        console.error("Failed to load connections:", error);
        throw {
          variant: "destructive",
          title: "Failed to load connections",
          description:
            error.response?.data?.message || "Unable to fetch SMS connections.",
        };
      }
    };

    fetchConnections();
  }, []);

  // fetch templates
  useEffect(() => {
    smsTemplateService.getAll().then((res) => {
      if (res.success && res.data) {
        setTemplates(res.data);
      }
    });
  }, []);

  // fetch bulk templates
  useEffect(() => {
    
    smsTemplateService.getAll().then((res) => {
      
      if (res.success && res.data) {
        if (selectedBulkClientId) {
          setBulkTemplateText("");
          let templates = res.data;
          console.log(templates);
          console.log(selectedBulkClientId);
          const template = templates.filter(
            (t) => t.clientId === Number(selectedBulkClientId)
          );
          setBulkTemplates(template);
          console.log(bulktemplates);
        }
      }
    });
  }, [selectedBulkClientId]);

  //         fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const userResponse: ApiResponse<User[]> = await apiClient.get(
          API_ENDPOINTS.USERS
        );
        if (userResponse.success && userResponse.data) {
          setUsers(userResponse.data);
        } else {
          console.warn("No users found or API returned an error.");
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  //  fetch branches/ groups
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response: ApiResponse<Branch[]> = await apiClient.get(
          API_ENDPOINTS.BRANCH
        );
        if (response.success && response.data) {
          setBranches(response.data);
        }
      } catch (error) {
        console.error("Error fetching branches:", error);
      }
    };

    fetchBranches();
  }, []);

  const validatePayload = () => {
    
    if (!templateName) {
      alert("Template name is required.");
      return false;
    }

    if (!templateText) {
      alert("Template text is required.");
      return false;
    }

    if (
      selectedClientId === "" ||
      selectedClientId === null ||
      isNaN(Number(selectedClientId))
    ) {
      alert("Client not selected.");
      return false;
    }

    if (selectedGroupId === null || isNaN(Number(selectedGroupId))) {
      alert("Group not selected.");
      return false;
    }

    return true;
  };

  //   save template
  const handleSave = async () => {
    
    if (!validatePayload()) {
      return;
    }
    const payload = {
      name: templateName,
      content: templateText,
      client_id: selectedClientId ? Number(selectedClientId) : undefined,
      group_id: selectedGroupId ?? undefined,
      parameter: selectedParameter,
      requiresPtp: requiresPtpChecked,
    };

    let res;

    if (selectedTemplateId) {
      // Update existing template
      res = await smsTemplateService.update(
        Number(selectedTemplateId),
        payload
      );
    } else {
      // Create new template
      res = await smsTemplateService.create(payload);
    }

    if (res.success && res.data) {
      // Refresh list or update locally
      if (res.success && res.data) {
        const updatedTemplate = res.data as SmsTemplate;

        resetForm();
        smsTemplateService.getAll().then((res) => {
          if (res.success && res.data) {
            setTemplates(res.data);
          }
        });
        alert(
          selectedTemplateId
            ? "Template updated successfully!"
            : "Template created successfully!"
        );
      }
    } else {
      alert("Failed to save template");
    }
  };

  ///     update templates field setter
  useEffect(() => {
    
    if (selectedTemplateId) {
      const template = templates.find(
        (t) => t.id === Number(selectedTemplateId)
      );
      if (template) {
        setTemplateName(template.name || "");
        setTemplateText(template.content || "");
        setSelectedClientId(
          template.clientId ? String(template.clientId) : ""
        );
        setSelectedGroupId(template.groupId || null);
        // setSelectedParameter(template.parameter || "");
        setRequiresPtpChecked(template.requiresPtp || false);
      }
    } else {
      // Reset fields if no template selected
      setTemplateName("");
      setTemplateText("");
      setSelectedClientId("");
      setSelectedGroupId(null);
      setSelectedParameter("");
      setRequiresPtpChecked(false);
    }
  }, [selectedTemplateId, templates]);

  ///     update Bulk templates field setter
  useEffect(() => {
    
    if (selectedBulkTemplateId) {
      const template = bulktemplates.find(
        (t) => t.id === Number(selectedBulkTemplateId)
      );
      if (template) {
        setBulkTemplateText(template.content || "");
      }
    } else {
      setBulkTemplateText("");
    }
  }, [selectedBulkTemplateId, bulktemplates]);

  // delete template
  const handleDelete = async () => {
    
    if (!selectedTemplateId) return alert("No template selected");

    const isConfirmed = window.confirm(
      "Are you sure you want to delete this template?"
    );
    if (!isConfirmed) {
      resetForm();
      return;
    }

    const res = await smsTemplateService.remove(Number(selectedTemplateId));
    if (res.success) {
      alert("Template deleted!");
      resetForm();
      smsTemplateService.getAll().then((res) => {
        if (res.success && res.data) {
          setTemplates(res.data);
        }
      });
    } else {
      alert("Failed to delete template");
    }
  };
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

  // Fetch accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      if (!selectedStatusCodeId) return;
      console.log("Selected Status Code ID:", selectedStatusCodeId);

      try {
        const res: any = await apiClient.get(
          `${API_ENDPOINTS.ACCOUNT}/all/account?statusId=${selectedStatusCodeId}`
        );

        console.log("API Response:", res);

        //  Safely handle various response shapes
        const accountsData: any[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];

        if (!Array.isArray(accountsData)) {
          console.error("Expected an array but got:", accountsData);
          return;
        }

        const filteredAccounts = accountsData.filter(
          (acc: any) => acc.status.toString() === selectedStatusCodeId
        );

        console.log("Filtered Accounts:", filteredAccounts);
        setAccounts(filteredAccounts);
      } catch (err) {
        console.error("Error fetching accounts:", err);
      }
    };

    fetchAccounts();
  }, [selectedStatusCodeId]);

  //            Fetch accounts for parameters
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res: any = await apiClient.get(`${API_ENDPOINTS.ACCOUNT}/all-original`);

        console.log("API Response:", res);

        //  Safely handle various response shapes
        const accountsData: any[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];

        setAccountsParam(accountsData);
      } catch (err) {
        console.error("Error fetching accounts:", err);
      }
    };

    fetchAccounts();
  }, []);

  // sending bulk SMS

  const handleSendBulkSms = async () => {
    
    try {
      // Validate required fields
      if (
        !selectedStatusCodeId ||
        !selectedBulkTemplateId ||
        !selectedBulkConnectionsId ||
        (!sendImmediatelyChecked && (!sendBulkDate || !sendBulkTime))
      ) {
        alert("Please fill in all required fields before sending.");
        return;
      }

      // Gather connection info
      const selectedConnection = bulkconnections.find(
        (conn) => String(conn.id) === String(selectedBulkConnectionsId)
      );

      if (!selectedConnection) {
        alert("Invalid connection selected.");
        return;
      }

      // Filter valid account IDs from accounts list
      console.log(accounts);
      const accountIds = accounts
        .filter((acc) => acc && acc.recordNo)
        .map((acc) => acc.recordNo);

      if (accountIds.length === 0) {
        alert("No valid accounts found for sending SMS.");
        return;
      }
      //  Dynamic keyword replacer
      const replaceKeywords = (msg: string) => {
        let replacedMsg = msg;

        keywords.forEach((kw) => {
          console.log(kw);
          const key = kw.keywordName.replace(/[{}]/g, "").trim(); // e.g. 'name' from '{{name}}'
          const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "gi");

          // Try to find matching field from account (case-insensitive)
          const accValue = `${kw.description}`; // fallback: show description in []

          replacedMsg = replacedMsg.replace(regex, accValue);
        });

        return replacedMsg;
      };
      const template = bulktemplateText.trim();


      const isImmediate = Boolean(sendImmediatelyChecked);
      const finalSendBulkDate = isImmediate ? null : sendBulkDate || "";
      const finalSendBulkTime = isImmediate ? null : sendBulkTime || "";
      //  Build payload
      const payload = {
        connectionId: selectedBulkConnectionsId,
        accountIds,
        message: replaceKeywords(template).trim(),
        sendBulkDate: finalSendBulkDate,
        sendBulkTime: finalSendBulkTime,
      };

      console.log("📤 Sending Bulk SMS with Payload:", payload);

      // Send to backend
      const res = await apiClient.post(API_ENDPOINTS.SEND_BULK_SMS, payload);
      console.log(res, res.data);
      // Handle response
      let messages: any = res.data;
      if (res && res.data) {
        alert(messages.message);
        console.log("SMS API Response:", res);
      } else {
        alert("Failed to send SMS — unexpected server response.");
      }
    } catch (error: any) {
      console.error(" Error sending bulk SMS:", error);
      alert(
        error.response?.data?.message ||
        "An unexpected error occurred while sending SMS."
      );
    }
  };

  //  account column insert
  const handleColumnInsert = (column: string) => {
    setSelectedColumn(column);
    insertAtCursor(`[[${column}]]`);
  };

  // insert text into a textarea at cursor
  const insertAtCursor = (text: string) => {
    setTemplateText((prev) => `${prev} ${text}`);
  };

  useEffect(() => {
    // setSenderIds().then(setSenderIds);
  }, []);

  const handleLimitChange = (id: string, value: string) => {
    const limit = value === "" ? null : Number(value);
    // updateSmsLimit(id, limit).then((updatedSenderId) => {
    //   setSenderIds((prevSenderIds) =>
    //     prevSenderIds.map((s) => (s.id === id ? updatedSenderId : s))
    //   );
    // });
  };

  const handleKeywordInsert = (id: string) => {
    setSelectedId(id);
    const selectedKeyword = keywords.find((k) => k.id.toString() === id);
    if (selectedKeyword) {
      const keywordPlaceholder = `{{${selectedKeyword.keywordName}}}`;
      setTemplateText((prev) => `${prev} ${keywordPlaceholder}`);
    }
  };
  //             SMS Reports
  const [report, setReport] = useState<ReportSummary>({
    totalSent: 0,
    delivered: 0,
    failed: 0,
    successRate: "0%",
  });
  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<SmsMessage[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  //                fetch reports Status
  useEffect(() => {
    
    let mounted = true;

    const fetchReport = async () => {
      
      try {
        const res: ApiResponse = await apiClient.post(API_ENDPOINTS.SMS_REPORT);

        console.log("📩 Full Response:", res);


        // Safely access the nested data

        const reportData: any =
          (res as any)?.data?.data && typeof (res as any).data.data === "object"
            ? (res as any).data.data
            : {};
        const reportDatas = res?.data;
        console.log("Reports Data", reportDatas);


        const messages = Array.isArray(reportData.messages)
          ? reportData.messages
          : [];
        console.log("Messages",messages);

        // 🔹 Normalize messages to consistent format for frontend
        const normalizedMessages = messages.map((msg: any) => {
          const userId = msg.userId || msg.user_id;
          const username = msg.user 
            ? msg.user.name
            : 'Unknown';
          
          return {
            id: msg.id,
            smsid: msg.response?.success?.[0]?.smsid || msg.id,
            text: msg.text,
            status: msg.status?.toLowerCase() ?? "unknown",
            sdate: msg.createdAt,
            phone: msg.phone,
            account_id: msg.account_id,
            userId: userId,
            clientName:msg.account.client?.name??"",
            agentName:msg.account.agent?.name??"",
            contractNumber:msg.account.contractNumber,
            customerID:msg.account.customerId,
            username: username,
            partmax: msg.response?.success?.length ?? 1,
            partnum: msg.response?.success?.[0]?.parts ?? "1",
          };
        });

        if (mounted) {
          setMessages(normalizedMessages);
          setFilteredMessages(normalizedMessages);

          const totalSent = normalizedMessages.length;
          const delivered = normalizedMessages.filter(
            (m: { status: string; }) => m.status === "sent"
          ).length;
          const failed = normalizedMessages.filter(
            (m: { status: string; }) => m.status !== "sent"
          ).length;

          const successRate =
            totalSent > 0
              ? `${((delivered / totalSent) * 100).toFixed(1)}%`
              : "0%";

          setReport({
            totalSent,
            delivered,
            failed,
            successRate,
          });
        }

        console.log("✅ Report Summary:", {
          totalSent: reportData.totalSent,
          delivered: reportData.delivered,
          failed: reportData.failed,
          successRate: reportData.successRate,
        });
      } catch (err) {
        console.error("❌ Failed to generate report:", err);
        if (mounted) alert("Failed to generate report.");
      }
    };

    fetchReport();

    return () => {
      mounted = false;
    };
  }, []);

  // Filter messages based on date range
  const filterReports = () => {
    
    if (!fromDate || !toDate) {
      alert("Please select both From and To dates.");
      return;
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);

    const filtered = messages.filter((msg) => {
      const msgDate = new Date(msg.sdate);
      return msgDate >= from && msgDate <= to;
    });

    setFilteredMessages(filtered);
    downloadCSV(filtered);
  };


  // Convert filtered data to CSV and trigger download
  const downloadCSV = (data: SmsMessage[]) => {
    
  if (data.length === 0) {
    alert("No records found in this date range.");
    return;
  }

  const headers = [
    "SMS ID",
    "Phone",
    "Text",
    "Status",
    "Date",
    "Parts",
    "User Name",
    "Client Name",
    "Agent Name",
    "Contract Number",
    "Customer ID",
  ];

  const rows = data.map((msg) => [
    msg.smsid ?? "",
    msg.phone ?? "",
    `"${(msg.text ?? "").replace(/"/g, '""').replace(/\n/g, " ")}"`,
     msg.status??"", 
    formatDateOnly(msg.sdate),
    msg.partmax ?? "",
    msg.username ?? "",
    msg.clientName ?? "",
    msg.agentName ?? "",
    msg.contractNumber ?? "",
    msg.customerID ?? "",
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers, ...rows].map((r) => r.join(",")).join("\n");

  const link = document.createElement("a");
  link.href = encodeURI(csvContent);
  link.download = `sms_report_${fromDate}_to_${toDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

  // Export CSV (all data)
  const formatDateOnly = (value: any) => {
    
    if (!value) return "";
    const date = new Date(value);
    if (isNaN(date.getTime())) return value; // fallback if invalid
    return date.toISOString().split("T")[0]; // YYYY-MM-DD
  };

  const exportCSV = (messages: any[]) => {
    
  if (!messages || messages.length === 0) {
    alert("No data available to export.");
    return;
  }

  const escapeCSV = (value: any) => {
    if (value === null || value === undefined) return "";
    const str = String(value).replace(/"/g, '""');
    return /[",\n]/.test(str) ? `"${str}"` : str;
  };

  const headers = [
    "SMS ID",
    "Phone",
    "Text",
    "Status",
    "Date",
    "Parts",
    "User Name",
    "Client Name",
    "Agent Name",
    "Contract Number",
    "Customer ID",
  ];

  const rows = messages.map((msg) => [
    escapeCSV(msg.smsid),
    escapeCSV(msg.phone),
    escapeCSV(msg.text),
    escapeCSV((msg.status ?? "UNKNOWN").toUpperCase()),
    escapeCSV(formatDateOnly(msg.sdate)),
    escapeCSV(msg.partmax),
    escapeCSV(msg.username),
    escapeCSV(msg.clientName),
    escapeCSV(msg.agentName),
    escapeCSV(msg.contractNumber),
    escapeCSV(msg.customerID),
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sms_report_all.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

  

  // const exportCSV = () => {
  //   if (messages.length === 0) {
  //     alert("No data available to export.");
  //     return;
  //   }

  //   // Assuming messages is an array of message objects
  //   const csvRows = [
  //     // Header row
  //     ["SMS ID", "Phone", "Text", "Status", "Date", "Parts"],

  //     // Data rows
  //     ...messages.map((msg) => [
  //       msg.smsid || "", // Fallback to empty string if undefined or null
  //       msg.phone || "", // Fallback to empty string if undefined or null
  //       msg.text ? `"${msg.text.replace(/,/g, "")}"` : "", // Wrap text in quotes and remove commas
  //       msg.status === 0 ? "Delivered" : msg.status || "", // If status is 0, display "Delivered", else display the status
  //       msg.sdate || "", // Fallback to empty string if undefined or null
  //       msg.partmax || "", // Fallback to empty string if undefined or null
  //     ]),
  //   ];

  //   // Convert the rows into a CSV string
  //   const csvString = csvRows
  //     .map(row => row.join(","))
  //     .join("\n");

  //   const csvContent =
  //     "data:text/csv;charset=utf-8," +
  //     csvRows.map((r) => r.join(",")).join("\n");

  //   const encodedUri = encodeURI(csvContent);
  //   const link = document.createElement("a");
  //   link.href = encodedUri;
  //   link.download = `sms_report_all.csv`;
  //   document.body.appendChild(link);
  //   link.click();
  //   document.body.removeChild(link);
  // };

 const exportPDF = (data: any[]) => {
  const tableRows = data
    .map(
      (item) => `
      <tr>
        <td>${item.smsid ?? ""}</td>
        <td>${item.phone ?? ""}</td>
        <td class="wrap">${item.text ?? ""}</td>
        <td>${(item.status ?? "UNKNOWN").toUpperCase()}</td>
        <td>${formatDateOnly(item.sdate)}</td>
        <td>${item.partmax ?? ""}</td>
        <td>${item.username ?? ""}</td>
        <td>${item.clientName ?? ""}</td>
        <td>${item.agentName ?? ""}</td>
        <td>${item.contractNumber ?? ""}</td>
        <td>${item.customerID ?? ""}</td>
      </tr>
    `
    )
    .join("");

  const html = `
  <html>
    <head>
      <style>
        body { font-family: Helvetica, Arial, sans-serif; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        th, td { border: 1px solid #000; padding: 6px; word-break: break-word; }
        th { background: #f2f2f2; }
        .wrap { white-space: normal; }
      </style>
    </head>
    <body>
      <h2>SMS Delivery Report</h2>
      <table>
        <thead>
          <tr>
            <th>SMS ID</th>
            <th>Phone</th>
            <th>Text</th>
            <th>Status</th>
            <th>Date</th>
            <th>Parts</th>
            <th>User Name</th>
            <th>Client Name</th>
            <th>Agent Name</th>
            <th>Contract Number</th>
            <th>Customer ID</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </body>
  </html>
  `;

  html2pdf().from(html).set({
    margin: 10,
    filename: "SMS_Report.pdf",
    html2canvas: { scale: 2 },
    jsPDF: { unit: "pt", format: "a4", orientation: "landscape" },
  }).save();
};


  // const exportPDF = (data: any[]) => {
  //   const doc = new jsPDF({
  //     orientation: "landscape",
  //     unit: "pt",
  //     format: "a4",
  //   });

  //   const pageWidth = doc.internal.pageSize.getWidth();
  //   const margin = 40;
  //   const usableWidth = pageWidth - margin * 2;
  //   const colCount = 5;
  //   const colWidth = usableWidth / colCount;

  //   let y = 60;

  //   // Title
  //   doc.setFontSize(16);
  //   doc.text("SMS Delivery Report", margin, y);
  //   y += 30;

  //   // Headers
  //   const headers = ["SMS ID","Phone", "Text", "Status", "Date", "Parts"];
  //   doc.setFontSize(11);
  //   doc.setFont("helvetica", "bold");

  //   headers.forEach((header, i) => {
  //     doc.text(header, margin + i * colWidth, y);
  //   });

  //   doc.setFont("helvetica", "normal");
  //   y += 20;

  //   data.forEach((item, rowIndex) => {
  //     if (y > doc.internal.pageSize.getHeight() - 40) {
  //       doc.addPage();
  //       y = 60;
  //     }

  //     const row = [
  //       item.smsid?.toString() ?? "",
  //       item.phone,
  //       item.text ?? "",
  //       item.status?.toUpperCase() ?? "UNKNOWN",
  //       item.sdate ?? "",
  //       item.partmax?.toString() ?? "",
  //     ];

  //     row.forEach((cell, i) => {
  //       const wrapped = doc.splitTextToSize(cell, colWidth - 10); // wrap text
  //       doc.text(wrapped, margin + i * colWidth, y);
  //     });

  //     // Find tallest cell in the row for consistent spacing
  //     const rowHeight = Math.max(
  //       ...row.map((cell) => doc.splitTextToSize(cell, colWidth - 10).length)
  //     );
  //     y += rowHeight * 14 + 5;
  //   });

  //   doc.save("SMS_Report.pdf");
  // };


  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">{t("button.sms_settings")}</h1>
      <Tabs defaultValue="template" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="template">{t("label.template_title")}</TabsTrigger>
          <TabsTrigger value="bulk-manual-sms">{t("label.bulk_manual_sms")}</TabsTrigger>
          <TabsTrigger value="keywords">{t("label.keywords")}</TabsTrigger>
          <TabsTrigger value="automated-sms-delivery">
            {t("label.automated_sms_delivery")}
          </TabsTrigger>
          <TabsTrigger value="sms-report">{t("label.sms_report")}</TabsTrigger>
          <TabsTrigger value="sender-id">{t("label.sender_id")}</TabsTrigger>
          <TabsTrigger value="opt-out-management">
            {t("label.opt_out_management")}
          </TabsTrigger>
        </TabsList>
        {/* Template */}
        <TabsContent value="template">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.template_title")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.create_and_manage_sms_templates")}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="select-template">
                    {t("label.select_existing_template")}
                  </Label>
                  <Select
                    key={selectedTemplateId ?? "none"}
                    value={selectedTemplateId ?? ""}
                    onValueChange={(value) => setSelectedTemplateId(value)}
                  >
                    <SelectTrigger id="select-template">
                      <SelectValue placeholder={t("label.select_template")} />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem
                          key={template.id}
                          value={template.id.toString()}
                        >
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="columns">{t("label.account_columns")}</Label>
                  <Select
                    value={selectedColumn}
                    onValueChange={handleColumnInsert}
                  >
                    <SelectTrigger id="columns">
                      <SelectValue placeholder={t("label.select_account_column")} />
                    </SelectTrigger>
                    <SelectContent>
                      {accountColumns.map((col) => (
                        <SelectItem key={col} value={col}>
                          {col}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="filter-client">{t("label.filter_by_client")}</Label>
                  <Select
                    value={selectedClientId}
                    onValueChange={(value) => setSelectedClientId(value)}
                  >
                    <SelectTrigger id="filter-client">
                      <SelectValue placeholder={t("label.select_client")} />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.length > 0 ? (
                        clients.map((client) => (
                          <SelectItem key={client.id} value={String(client.id)}>
                            {client.clientName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          {t("label.no_clients_found")}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2 mt-6">
                  <Checkbox
                    id="ptp-info"
                    checked={requiresPtpChecked}
                    onCheckedChange={(checked) =>
                      setRequiresPtpChecked(checked === true)
                    }
                  />
                  <Label htmlFor="ptp-info">{t("label.requires_ptp_information")}</Label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="group">{t("label.group")}</Label>
                  <Select
                    value={selectedGroupId?.toString()}
                    onValueChange={(value) => setSelectedGroupId(Number(value))}
                  >
                    <SelectTrigger id="group">
                      <SelectValue placeholder={t("label.select_group")} />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem
                          key={branch.id}
                          value={branch.id.toString()}
                        >
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="keywordsSelector">{t("label.keywords")}</Label>
                  <Select
                    value={selectedId}
                    onValueChange={handleKeywordInsert}
                  >
                    <SelectTrigger id="keywordsSelector">
                      <SelectValue placeholder={t("label.select_keywords")} />
                    </SelectTrigger>
                    <SelectContent>
                      {keywords.map((keyword) => (
                        <SelectItem
                          key={keyword.id}
                          value={keyword.id.toString()}
                        >
                          {`[${keyword.keywordName}]`} - {keyword.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">

              </div>
              {/* <div className="flex justify-between items-center">
                <Button>Add to Text</Button>
                <Button variant="outline">Preview with Data</Button>
              </div> */}

              <div className="space-y-2">
                <Label htmlFor="template-text">{t("label.type_your_template_here")}</Label>
                <Textarea
                  id="template-text"
                  placeholder={t("label.type_your_template_here")}
                  value={templateText}
                  onChange={(e) => setTemplateText(e.target.value)}
                  className="min-h-[150px]"
                />
                <div className="text-right text-sm text-gray-500">
                  {templateText.length} / {maxCharacters} {t("label.characters_klhrhm")}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="save-template-as">{t("label.save_template_as")}</Label>
                <Input
                  id="save-template-as"
                  placeholder=""
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button onClick={handleSave}>{t("button.save_template")}</Button>
                <Button variant="outline" onClick={() => setTemplateText("")}>
                  {t("button.clear_text")}
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                  {t("button.delete_template")}
                </Button>
              </div>
            </CardContent>
          </Card>
          {/* Saved Templates Section */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">{t("label.saved_templates")}</h2>
            {templates.length === 0 ? (
              <p className="text-gray-500">{t("label.no_templates_saved_yet")}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <Card
                    key={template.id}
                    className="relative p-4 shadow-md border rounded-xl hover:shadow-lg transition-all"
                  >
                    {/* Edit & Delete icons */}
                    <div className="absolute top-2 right-3 flex space-x-2">
                      <button
                        onClick={() => setSelectedTemplateId(template.id.toString())}
                        className="text-blue-500 hover:text-blue-700"
                        title={t("button.edit_template")}
                      >
                        <Pencil className="w-4 h-4" />

                      </button>
                      <button
                        onClick={() => { setSelectedTemplateId(template.id.toString()); handleDelete() }}
                        className="text-red-500 hover:text-red-700"
                        title={t("button.delete_template")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Template Info */}
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-semibold">
                        {template.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {template.content || "No content available"}
                    </CardContent>

                    {/* Load Button */}
                    <Button
                      onClick={() => {
                        setTemplateName(template.name);
                        setTemplateText(template.content);
                        setSelectedTemplateId(template.id.toString());
                      }}
                      className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      {t("button.load_template")}
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>

        </TabsContent>
        {/* Bulk Manual Sms */}
        <TabsContent value="bulk-manual-sms">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.bulk_manual_sms")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.send_sms_messages_to_multiple_recipients_at_once")}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient-list">{t("label.recipient_list")}</Label>
                  <Select
                    onValueChange={setSelectedStatusCodeId}
                    value={selectedStatusCodeId}
                  >
                    <SelectTrigger id="recipient-list">
                      <SelectValue placeholder={t("label.select_recipient_list")} />
                    </SelectTrigger>
                    <SelectContent>
                      {statusCodes.map((status) => (
                        <SelectItem
                          key={status.id}
                          value={status.id.toString()}
                        >
                          {status.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filter-client">{t("label.filter_by_client")}</Label>
                  <Select
                    value={selectedBulkClientId || undefined}
                    onValueChange={(value) => setSelectedBulkClientId(value)}
                  >
                    <SelectTrigger id="filter-client">
                      <SelectValue placeholder={t("label.select_client")} />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.length > 0 ? (
                        clients.map((client) => (
                          <SelectItem key={client.id} value={String(client.id)}>
                            {client.clientName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          {t("label.no_clients_found")}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="message-template">{t("label.message_template")}</Label>
                  <Select
                    key={selectedBulkTemplateId ?? "none"}
                    value={selectedBulkTemplateId ?? undefined}
                    onValueChange={(value) => setSelectedBulkTemplateId(value)}
                  >
                    <SelectTrigger id="message-template">
                      <SelectValue placeholder={t("label.select_template")} />
                    </SelectTrigger>
                    <SelectContent>
                      {bulktemplates.map((template) => (
                        <SelectItem
                          key={template.id}
                          value={template.id.toString()}
                        >
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="select-connection">{t("label.connection")}</Label>
                  <Select
                    value={selectedBulkConnectionsId || undefined}
                    onValueChange={(value) =>
                      setSelectedBulkConnectionsId(value)
                    }
                  >
                    <SelectTrigger id="select-connection">
                      <SelectValue placeholder={t("label.select_connection")} />
                    </SelectTrigger>
                    <SelectContent>
                      {bulkconnections.length > 0 ? (
                        bulkconnections.map((connections) => (
                          <SelectItem
                            key={connections.id}
                            value={String(connections.id)}
                          >
                            {connections.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          {t("label.no_connection_found")}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* <div className="space-y-2">
                  <Label htmlFor="filter-client">Filter by Client</Label>
                  <Select
                    value={selectedBulkClientId || undefined}
                    onValueChange={(value) => setSelectedBulkClientId(value)}
                  >
                    <SelectTrigger id="filter-client">
                      <SelectValue placeholder="Select Client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.length > 0 ? (
                        clients.map((client) => (
                          <SelectItem key={client.id} value={String(client.id)}>
                            {client.clientName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No Clients Found
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
               <div className="space-y-2">
                  <Label htmlFor="select-connection">Connection</Label>
                  <Select
                    value={selectedBulkConnectionsId || undefined}
                    onValueChange={(value) => setSelectedBulkConnectionsId(value)}
                  >
                    <SelectTrigger id="select-connection">
                      <SelectValue placeholder="Select Connection" />
                    </SelectTrigger>
                    <SelectContent>
                      {bulkconnections.length > 0 ? (
                        bulkconnections.map((connections) => (
                          <SelectItem key={connections.id} value={String(connections.id)}>
                            {connections.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No Connection Found
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
               */}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bulk-message">{t("label.message_content")}</Label>
                <Textarea
                  id="bulk-message"
                  value={bulktemplateText}
                  onChange={(e) => setBulkTemplateText(e.target.value)}
                  placeholder={t("label.type_your_bulk_sms_message_here")}
                  className="min-h-[120px]"
                />
                <div className="text-right text-sm text-gray-500">
                  {bulktemplateText ? bulktemplateText.length : 0} {t("label.160_characters")}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="send-date">{t("label.send_date")}</Label>
                  <Input
                    id="send-date"
                    type="date"
                    onChange={(e) => {
                      setSendBulkDate(e.target.value);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="send-time">{t("label.send_time")}</Label>
                  <Input
                    id="send-time"
                    type="time"
                    onChange={(e) => {
                      setSendBulkTime(e.target.value);
                    }}
                  />
                </div>
                <div className="flex items-center space-x-2 mt-6">
                  <Checkbox
                    id="send-immediately"
                    checked={sendImmediatelyChecked}
                    onCheckedChange={(checked) =>
                      setSendImmediatelyChecked(checked === true)
                    }
                  />
                  <Label htmlFor="send-immediately">{t("label.send_immediately")}</Label>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="delivery-report"
                    checked={requestDeliveryReportChecked}
                    onCheckedChange={(checked) =>
                      setRequestDeliveryReportChecked(checked === true)
                    }
                  />
                  <Label htmlFor="delivery-report">
                    {t("label.request_delivery_report")}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="exclude-opted-out"
                    checked={excludeOptedOutNumbersChecked}
                    onCheckedChange={(checked) =>
                      setExcludeOptedOutNumbersChecked(checked === true)
                    }
                  />
                  <Label htmlFor="exclude-opted-out">
                    {t("label.exclude_opted_out_numbers")}
                  </Label>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">{t("button.preview_recipients")}</Button>
                <Button onClick={handleSendBulkSms}>{t("button.send_bulk_sms")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>{" "}
        {/* Keyword Selector */}
        <TabsContent value="keywords">
          <Card className="p-6">
            <CardHeader>
              <CardTitle>{t("label.save_keywords_for_sms_templates")}</CardTitle>
              <p>
                {t("label.add_custom_keywords_that_can_be_used_in_sms_messages_example")}
                {`[name], [debtor_amount]`}
              </p>
            </CardHeader>

            <CardContent>
              {/* Add Keyword */}
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <Input
                    placeholder={t("label.enter_numeric_value")}
                    value={keywordName}
                    onChange={(e) => {
                      const value = e.target.value;


                      if (!/^[a-zA-Z0-9]*$/.test(value)) {
                        console.warn("Only letters and digits are allowed.");
                        return;
                      }

                      setKeywordName(value);
                    }}
                  />
                </div>

                <div className="flex-1">
                  <Input
                    placeholder={t("label.e_g_customer_full_name")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddKeyword}>{t("button.add_keyword")}</Button>
              </div>

              <Separator className="my-4" />

              {/* Keyword List */}
              <h3 className="text-lg font-semibold mb-3">
                {t("label.available_keywords")}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {keywords.length === 0 ? (
                  <p className="text-gray-500">{t("label.no_keywords_found")}</p>
                ) : (
                  keywords.map((keyword) => (
                    <div
                      key={keyword.id}
                      className="flex justify-between items-center border p-3 rounded-lg"
                    >
                      <div>
                        <span className="font-mono text-primary text-sm">
                          [{keyword.keywordName}]
                        </span>
                        <p className="text-xs text-gray-500">
                          {keyword.description}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleCopy(`[${keyword.keywordName}]`)}
                        >
                          <Copy size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteKeyword(keyword.id)}
                        >
                          <Trash2 size={16} className="text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* <div className="mt-6 flex justify-end">
          <Button>Update SMS Settings</Button>
        </div> */}
            </CardContent>
          </Card>
        </TabsContent>
        {/* Automated SMS Delivery */}
        <TabsContent value="automated-sms-delivery">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.automated_sms_delivery")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.configure_automatic_sms_triggers_and_schedules")}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.payment_reminders")}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="enable-payment-reminders" />
                    <Label htmlFor="enable-payment-reminders">
                      {t("label.enable_payment_reminders")}
                    </Label>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reminder-days">{t("label.days_before_due_date")}</Label>
                    <Select>
                      <SelectTrigger id="reminder-days">
                        <SelectValue placeholder={t("label.select_days")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t("label.1_day")}</SelectItem>
                        <SelectItem value="3">{t("label.3_days")}</SelectItem>
                        <SelectItem value="7">{t("label.7_days")}</SelectItem>
                        <SelectItem value="14">{t("label.14_days_y1imok")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment-reminder-template">
                    {t("label.reminder_template")}
                  </Label>
                  <Select>
                    <SelectTrigger id="payment-reminder-template">
                      <SelectValue placeholder={t("label.placeholder_select_template")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gentle-reminder">
                        {t("label.gentle_reminder")}
                      </SelectItem>
                      <SelectItem value="urgent-reminder">
                        {t("label.urgent_reminder")}
                      </SelectItem>
                      <SelectItem value="final-notice">{t("label.final_notice")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {t("label.account_status_updates")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="enable-status-updates" />
                    <Label htmlFor="enable-status-updates">
                      {t("label.enable_status_updates")}
                    </Label>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="update-frequency">{t("label.update_frequency")}</Label>
                    <Select>
                      <SelectTrigger id="update-frequency">
                        <SelectValue placeholder={t("label.select_frequency")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">{t("label.report_tabs_daily")}</SelectItem>
                        <SelectItem value="weekly">{t("label.weekly")}</SelectItem>
                        <SelectItem value="monthly">{t("label.monthly")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.welcome_messages")}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="enable-welcome-sms" />
                    <Label htmlFor="enable-welcome-sms">{t("label.send_welcome_sms")}</Label>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="welcome-delay">{t("label.send_after_hours")}</Label>
                    <Input
                      id="welcome-delay"
                      type="number"
                      placeholder={t("label.0")}
                      min="0"
                      max="72"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.delivery_schedule")}</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="delivery-start">{t("label.start_time")}</Label>
                    <Input
                      id="delivery-start"
                      type="time"
                      defaultValue="09:00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delivery-end">{t("label.end_time")}</Label>
                    <Input id="delivery-end" type="time" defaultValue="18:00" />
                  </div>
                  <div className="flex items-center space-x-2 mt-6">
                    <Checkbox id="weekend-delivery" />
                    <Label htmlFor="weekend-delivery">{t("label.include_weekends")}</Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">{t("button.test_configuration")}</Button>
                <Button>{t("button.save_settings")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>{" "}


        {/* sms report */}
        <TabsContent value="sms-report">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.sms_report")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.view_and_configure_sms_reporting_and_analytics")}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="report-date-from">{t("label.from_date")}</Label>
                  <Input id="report-date-from" type="date" value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="report-date-to">{t("label.to_date")}</Label>
                  <Input id="report-date-to" type="date" value={toDate}
                    onChange={(e) => setToDate(e.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button className="w-full" onClick={filterReports}>{t("button.hard_collection_actions_generate_report")}</Button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <Card className="p-4">
                  <div className="text-2xl font-bold text-blue-600">{report.totalSent}</div>
                  <div className="text-sm text-gray-500">{t("label.total_sent")}</div>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl font-bold text-green-600">{report.delivered}</div>
                  <div className="text-sm text-gray-500">{t("label.delivered")}</div>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl font-bold text-red-600">{report.failed}</div>
                  <div className="text-sm text-gray-500">{t("message.dashboard_status_failed")}</div>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl font-bold text-purple-600">
                    {report.successRate}
                  </div>
                  <div className="text-sm text-gray-500">{t("label.success_rate")}</div>
                </Card>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.report_settings")}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="report-frequency">
                      {t("label.auto_report_frequency")}
                    </Label>
                    <Select>
                      <SelectTrigger id="report-frequency">
                        <SelectValue placeholder={t("label.select_frequency")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="disabled">{t("label.disabled")}</SelectItem>
                        <SelectItem value="daily">{t("label.report_tabs_daily")}</SelectItem>
                        <SelectItem value="weekly">{t("label.weekly")}</SelectItem>
                        <SelectItem value="monthly">{t("label.monthly")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="report-email">{t("label.send_reports_to")}</Label>
                    <Input
                      id="report-email"
                      type="email"
                      placeholder={t("label.admin_company_com")}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.export_options")}</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="include-timestamps" defaultChecked />
                    <Label htmlFor="include-timestamps">
                      {t("label.include_timestamps")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="include-delivery-status" defaultChecked />
                    <Label htmlFor="include-delivery-status">
                      {t("label.include_delivery_status")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="include-cost" />
                    <Label htmlFor="include-cost">
                      {t("label.include_cost_information")}
                    </Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => exportCSV(messages)} >{t("button.export_csv")}</Button>
                <Button variant="outline" onClick={() => exportPDF(messages)}>{t("button.export_pdf")}</Button>
                <Button>{t("button.save_report_settings")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>{" "}



        <TabsContent value="sender-id">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.sender_id")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.manage_sender_identification_for_your_sms_messages")}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.current_sender_ids")}</h3>
                <div className="space-y-3">
                  <div className="border rounded-lg overflow-hidden">
                    <div className="grid grid-cols-4 bg-gray-50 p-3 font-medium text-sm text-gray-600">
                      <div>{t("label.sender_id")}</div>
                      <div>{t("button.details")}</div>
                      <div>{t("label.limits_to_send_sms")}</div>
                      <div className="text-right">{t("button.actions")}</div>
                    </div>
                    {senderIds.map((senderId) => (
                      <div
                        key={senderId.id}
                        className="grid grid-cols-4 items-center p-3 border-t"
                      >
                        <div>
                          <div className="font-medium">{senderId.name}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">
                            {senderId.details}
                          </div>
                        </div>
                        <div>
                          <Input
                            type="number"
                            placeholder={t("label.n_a")}
                            className="w-24"
                            value={
                              senderId.limit === null ? "" : senderId.limit
                            }
                            onChange={(e) =>
                              handleLimitChange(senderId.id, e.target.value)
                            }
                          />
                        </div>
                        <div className="flex space-x-2 justify-end">
                          <Button variant="outline" size="sm">
                            {t("button.edit")}
                          </Button>
                          <Button variant="destructive" size="sm">
                            {t("button.label_delete")}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.add_new_sender_id")}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sender-id-type">{t("label.sender_id_type")}</Label>
                    <Select>
                      <SelectTrigger id="sender-id-type">
                        <SelectValue placeholder={t("label.select_type")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alphanumeric">
                          {t("label.alphanumeric_11_chars_max")}
                        </SelectItem>
                        <SelectItem value="numeric">
                          {t("label.numeric_phone_number")}
                        </SelectItem>
                        <SelectItem value="shortcode">{t("label.short_code")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sender-id-value">{t("label.sender_id_value")}</Label>
                    <Input
                      id="sender-id-value"
                      placeholder={t("label.enter_sender_id")}
                      maxLength={11}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sender-purpose">{t("label.purpose_description")}</Label>
                  <Textarea
                    id="sender-purpose"
                    placeholder={t("label.describe_the_purpose_of_this_sender_id")}
                    className="min-h-[80px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country-registration">
                      {t("label.country_for_registration")}
                    </Label>
                    <Select>
                      <SelectTrigger id="country-registration">
                        <SelectValue placeholder={t("label.select_country")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="us">{t("label.united_states")}</SelectItem>
                        <SelectItem value="uk">{t("label.united_kingdom")}</SelectItem>
                        <SelectItem value="ca">{t("label.canada")}</SelectItem>
                        <SelectItem value="au">{t("label.australia")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2 mt-6">
                    <Checkbox id="default-sender" />
                    <Label htmlFor="default-sender">
                      {t("label.set_as_default_sender_id")}
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {t("label.registration_requirements")}
                </h3>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="text-sm text-yellow-800">
                    <strong>{t("label.note")}</strong> {t("label.alphanumeric_sender_ids_may_require_registration_with_carrie")}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">{t("button.check_availability")}</Button>
                <Button>{t("button.submit_for_registration")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="opt-out-management">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.opt_out_management")}</CardTitle>
              <p className="text-sm text-gray-500">
                {t("label.manage_customer_opt_out_preferences_and_compliance_settings")}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.opt_out_keywords")}</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{t("button.stop")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.standard_opt_out_keyword")}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        {t("button.edit")}
                      </Button>
                      <Button variant="destructive" size="sm" disabled>
                        {t("button.label_delete")}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{t("label.unsubscribe")}</div>
                      <div className="text-sm text-gray-500">
                        {t("label.alternative_opt_out_keyword")}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        {t("button.edit")}
                      </Button>
                      <Button variant="destructive" size="sm">
                        {t("button.label_delete")}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {t("label.add_custom_opt_out_keyword")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="custom-keyword">{t("label.keyword")}</Label>
                    <Input
                      id="custom-keyword"
                      placeholder={t("label.enter_keyword_e_g_quit")}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full">{t("button.add_keyword_ne6mga")}</Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {t("label.opt_out_response_settings")}
                </h3>
                <div className="space-y-2">
                  <Label htmlFor="opt-out-response">
                    {t("label.auto_response_message")}
                  </Label>
                  <Textarea
                    id="opt-out-response"
                    placeholder={t("label.you_have_been_successfully_unsubscribed_from_our_sms_notific")}
                    className="min-h-[80px]"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="send-confirmation" defaultChecked />
                  <Label htmlFor="send-confirmation">
                    {t("label.send_confirmation_message_when_user_opts_out")}
                  </Label>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.opt_in_settings")}</h3>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="opt-in-keywords">
                      {t("label.opt_in_keywords_comma_separated")}
                    </Label>
                    <Input
                      id="opt-in-keywords"
                      placeholder={t("label.start_yes_subscribe")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="opt-in-response">
                      {t("label.opt_in_confirmation_message")}
                    </Label>
                    <Textarea
                      id="opt-in-response"
                      placeholder={t("label.welcome_back_you_have_been_re_subscribed_to_our_sms_notifica")}
                      className="min-h-[80px]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.opted_out_numbers")}</h3>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    {t("label.total_opted_out_numbers")} <strong>247</strong>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      {t("button.export_list")}
                    </Button>
                    <Button variant="outline" size="sm">
                      {t("button.import_numbers")}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual-opt-out">
                    {t("label.manually_add_opt_out_number")}
                  </Label>
                  <div className="flex space-x-2">
                    <Input id="manual-opt-out" placeholder={t("label.1234567890")} />
                    <Button>{t("button.add")}</Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t("label.compliance_settings")}</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="auto-suppress" defaultChecked />
                    <Label htmlFor="auto-suppress">
                      {t("label.automatically_suppress_opted_out_numbers_from_all_campaigns")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="log-opt-outs" defaultChecked />
                    <Label htmlFor="log-opt-outs">
                      {t("label.log_all_opt_out_activities_for_compliance")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="respect-global-optout" defaultChecked />
                    <Label htmlFor="respect-global-optout">
                      {t("label.respect_carrier_level_opt_out_lists")}
                    </Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">{t("button.export_compliance_report")}</Button>
                <Button>{t("button.save_settings")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SMSSettings;